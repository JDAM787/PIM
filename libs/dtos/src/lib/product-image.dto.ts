/** Formatos de imagen aceptados para productos (front y back validan con la misma lista). */
export const PRODUCT_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
] as const;

export type ProductImageMimeType = (typeof PRODUCT_IMAGE_MIME_TYPES)[number];

/** Tamaño máximo por imagen: 10 MB. Debe coincidir con el `file_size_limit` del bucket. */
export const MAX_PRODUCT_IMAGE_BYTES = 10 * 1024 * 1024;

/** Tope de imágenes por producto: mantiene acotado el listado de la galería. */
export const MAX_IMAGES_PER_PRODUCT = 50;

/** Imagen de un producto con su URL pública en Supabase Storage. */
export interface ProductImageDto {
  id: string;
  url: string;
  filename: string;
  mimeType: string | null;
  sizeBytes: number | null;
  /** La imagen principal es la que se muestra como miniatura en el catálogo. */
  isMain: boolean;
  position: number;
  createdAt: string;
}

/** Datos del archivo para pedir una URL de subida firmada. */
export interface ImageUploadRequestDto {
  filename: string;
  mimeType: ProductImageMimeType;
  sizeBytes: number;
}

/**
 * Permiso de subida de un solo uso: el navegador sube el archivo directo a
 * Supabase Storage con `uploadToSignedUrl(path, token, file)`.
 */
export interface ImageUploadTicketDto {
  bucket: string;
  path: string;
  token: string;
}

/** Registra en la base de datos una imagen ya subida con su ticket. */
export interface RegisterProductImageDto extends ImageUploadRequestDto {
  path: string;
}
