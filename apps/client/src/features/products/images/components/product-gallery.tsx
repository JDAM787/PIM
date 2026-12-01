import { cn } from '@/lib/utils';

import {
  type MainImageListener,
  type ProductImagesState,
  useProductImages,
} from '../use-product-images';
import { ImageDropzone } from './image-dropzone';
import { ImageTile } from './image-tile';

function Notices({ notices }: { notices: string[] }) {
  if (notices.length === 0) return null;
  return (
    <ul
      role="alert"
      className="space-y-1 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive"
    >
      {notices.map((notice) => (
        <li key={notice}>{notice}</li>
      ))}
    </ul>
  );
}

function ImageGrid({
  state,
  className,
}: {
  state: ProductImagesState;
  className?: string;
}) {
  if (state.loading) {
    return <p className="text-sm text-muted-foreground">Cargando imágenes…</p>;
  }
  if (state.images.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Este producto aún no tiene imágenes. La primera que subas será la
        principal.
      </p>
    );
  }
  return (
    <ul
      aria-label="Imágenes del producto"
      className={cn('grid grid-cols-2 gap-3', className)}
    >
      {state.images.map((image) => (
        <ImageTile
          key={image.id}
          image={image}
          busy={state.busyId === image.id}
          onMakeMain={() => void state.makeMain(image.id)}
          onRemove={() => void state.remove(image.id)}
        />
      ))}
    </ul>
  );
}

/** Galería editable de un producto: subir, elegir principal y borrar. */
export function ProductGallery({
  productId,
  onMainChange,
  gridClassName,
}: {
  productId: string;
  onMainChange: MainImageListener;
  /** Columnas extra de la cuadrícula cuando hay más ancho (p. ej. en la ficha). */
  gridClassName?: string;
}) {
  const state = useProductImages(productId, onMainChange);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4">
      <ImageDropzone
        disabled={!state.canUpload}
        uploading={state.uploading}
        onFiles={(files) => void state.upload(files)}
      />
      <Notices notices={state.notices} />
      <ImageGrid state={state} className={gridClassName} />
    </div>
  );
}
