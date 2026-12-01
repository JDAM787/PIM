import type {
  ImageUploadRequestDto,
  ImageUploadTicketDto,
  ProductImageDto,
} from '@pim/dtos';

import { api } from '@/lib/api';
import { getCurrentAccountId } from '@/lib/current-account';
import { getSupabase } from '@/lib/supabase';

import type { ValidImageFile } from './validate-image-files';

async function imagesPath(productId: string): Promise<string> {
  const accountId = await getCurrentAccountId();
  return `/accounts/${accountId}/products/${productId}/images`;
}

export async function listProductImages(
  productId: string,
  signal?: AbortSignal
): Promise<ProductImageDto[]> {
  const { data } = await api.get<ProductImageDto[]>(
    await imagesPath(productId),
    { signal }
  );
  return data;
}

/**
 * Sube una imagen sin pasar el archivo por el server: pide un ticket firmado,
 * sube directo a Supabase Storage y registra la imagen en el producto.
 */
export async function uploadProductImage(
  productId: string,
  { file, mimeType }: ValidImageFile
): Promise<void> {
  const base = await imagesPath(productId);
  const request: ImageUploadRequestDto = {
    filename: file.name,
    mimeType,
    sizeBytes: file.size,
  };
  const { data: ticket } = await api.post<ImageUploadTicketDto>(
    `${base}/upload-url`,
    request
  );
  const { error } = await getSupabase()
    .storage.from(ticket.bucket)
    .uploadToSignedUrl(ticket.path, ticket.token, file, {
      contentType: mimeType,
    });
  if (error) {
    throw new Error(error.message);
  }
  await api.post<ProductImageDto[]>(base, { ...request, path: ticket.path });
}

export async function setMainProductImage(
  productId: string,
  imageId: string
): Promise<ProductImageDto[]> {
  const { data } = await api.patch<ProductImageDto[]>(
    `${await imagesPath(productId)}/${imageId}/main`
  );
  return data;
}

export async function deleteProductImage(
  productId: string,
  imageId: string
): Promise<ProductImageDto[]> {
  const { data } = await api.delete<ProductImageDto[]>(
    `${await imagesPath(productId)}/${imageId}`
  );
  return data;
}
