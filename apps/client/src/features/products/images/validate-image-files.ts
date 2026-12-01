import {
  MAX_PRODUCT_IMAGE_BYTES,
  PRODUCT_IMAGE_MIME_TYPES,
  type ProductImageMimeType,
} from '@pim/dtos';

export interface ValidImageFile {
  file: File;
  mimeType: ProductImageMimeType;
}

interface PartitionedFiles {
  accepted: ValidImageFile[];
  /** Mensajes listos para mostrar, uno por archivo descartado. */
  rejected: string[];
}

const MAX_MEGABYTES = MAX_PRODUCT_IMAGE_BYTES / (1024 * 1024);

/** `accept` del selector de archivos. */
export const IMAGE_ACCEPT = PRODUCT_IMAGE_MIME_TYPES.join(',');

function isProductImageMimeType(type: string): type is ProductImageMimeType {
  return PRODUCT_IMAGE_MIME_TYPES.some((allowed) => allowed === type);
}

type Verdict =
  | { ok: true; mimeType: ProductImageMimeType }
  | { ok: false; reason: string };

function checkFile(file: File): Verdict {
  if (!isProductImageMimeType(file.type)) {
    return {
      ok: false,
      reason: `${file.name}: formato no admitido (usa JPG, PNG, WebP o AVIF).`,
    };
  }
  if (file.size > MAX_PRODUCT_IMAGE_BYTES) {
    return {
      ok: false,
      reason: `${file.name}: pesa más de ${MAX_MEGABYTES} MB.`,
    };
  }
  return { ok: true, mimeType: file.type };
}

/** Separa los archivos válidos de los que no, respetando los huecos libres de la galería. */
export function partitionImageFiles(
  files: readonly File[],
  slotsLeft: number
): PartitionedFiles {
  const result: PartitionedFiles = { accepted: [], rejected: [] };
  for (const file of files) {
    const verdict = checkFile(file);
    if (!verdict.ok) {
      result.rejected.push(verdict.reason);
      continue;
    }
    if (result.accepted.length >= slotsLeft) {
      result.rejected.push(
        `${file.name}: el producto ya no admite más imágenes.`
      );
      continue;
    }
    result.accepted.push({ file, mimeType: verdict.mimeType });
  }
  return result;
}
