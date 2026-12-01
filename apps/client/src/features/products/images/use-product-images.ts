import { MAX_IMAGES_PER_PRODUCT, type ProductImageDto } from '@pim/dtos';
import { useEffect, useRef, useState } from 'react';

import {
  deleteProductImage,
  listProductImages,
  setMainProductImage,
  uploadProductImage,
} from './product-images-service';
import { partitionImageFiles } from './validate-image-files';

export type MainImageListener = (url: string | null) => void;

function mainUrlOf(images: ProductImageDto[]): string | null {
  return images.find((image) => image.isMain)?.url ?? null;
}

/**
 * Galería de un producto: carga, subida (en paralelo), principal y borrado.
 * Avisa con `onMainChange` cuando cambia la imagen principal para refrescar el catálogo.
 */
export function useProductImages(
  productId: string,
  onMainChange: MainImageListener
) {
  const [images, setImages] = useState<ProductImageDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notices, setNotices] = useState<string[]>([]);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    const controller = new AbortController();
    setLoading(true);
    listProductImages(productId, controller.signal)
      .then(setImages)
      .catch(() => {
        if (!controller.signal.aborted) {
          setNotices(['No pudimos cargar las imágenes.']);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => {
      alive.current = false;
      controller.abort();
    };
  }, [productId]);

  const apply = (next: ProductImageDto[]) => {
    setImages(next);
    onMainChange(mainUrlOf(next));
  };

  const upload = async (files: readonly File[]) => {
    const slotsLeft = MAX_IMAGES_PER_PRODUCT - images.length - uploading;
    const { accepted, rejected } = partitionImageFiles(files, slotsLeft);
    setNotices(rejected);
    if (accepted.length === 0) return;

    setUploading((count) => count + accepted.length);
    const results = await Promise.allSettled(
      accepted.map((file) => uploadProductImage(productId, file))
    );
    // Una sola lectura al final: las respuestas en paralelo pueden llegar desordenadas.
    const next = await listProductImages(productId).catch(() => null);
    if (!alive.current) return;
    setUploading((count) => count - accepted.length);
    if (next) apply(next);
    const failed = results.filter((result) => result.status === 'rejected');
    if (failed.length > 0) {
      setNotices((current) => [
        ...current,
        `No se pudieron subir ${failed.length} de ${accepted.length} imágenes.`,
      ]);
    }
  };

  const run = async (
    imageId: string,
    action: () => Promise<ProductImageDto[]>,
    failure: string
  ) => {
    setBusyId(imageId);
    setNotices([]);
    try {
      const next = await action();
      if (alive.current) apply(next);
    } catch {
      if (alive.current) setNotices([failure]);
    } finally {
      if (alive.current) setBusyId(null);
    }
  };

  const makeMain = (imageId: string) =>
    run(
      imageId,
      () => setMainProductImage(productId, imageId),
      'No se pudo marcar como principal.'
    );

  const remove = (imageId: string) =>
    run(
      imageId,
      () => deleteProductImage(productId, imageId),
      'No se pudo eliminar la imagen.'
    );

  return {
    images,
    loading,
    uploading,
    busyId,
    notices,
    canUpload: images.length + uploading < MAX_IMAGES_PER_PRODUCT,
    upload,
    makeMain,
    remove,
  };
}

export type ProductImagesState = ReturnType<typeof useProductImages>;
