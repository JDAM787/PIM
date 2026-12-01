import type {
  CreateProductDto,
  ProductDetailDto,
  ProductListQueryDto,
  ProductListResponseDto,
} from '@pim/dtos';

import { api } from '@/lib/api';
import { getCurrentAccountId } from '@/lib/current-account';

/** Listado de productos con filtros, orden y paginación por cursor. */
export async function listProducts(
  query: ProductListQueryDto = {}
): Promise<ProductListResponseDto> {
  const accountId = await getCurrentAccountId();
  const { data } = await api.get<ProductListResponseDto>(
    `/accounts/${accountId}/products`,
    { params: query }
  );
  return data;
}

export async function getProduct(
  productId: string,
  signal?: AbortSignal
): Promise<ProductDetailDto> {
  const accountId = await getCurrentAccountId();
  const { data } = await api.get<ProductDetailDto>(
    `/accounts/${accountId}/products/${productId}`,
    { signal }
  );
  return data;
}

/** Alta manual de un producto (o de una variante si trae `parentId`). */
export async function createProduct(
  body: CreateProductDto
): Promise<ProductDetailDto> {
  const accountId = await getCurrentAccountId();
  const { data } = await api.post<ProductDetailDto>(
    `/accounts/${accountId}/products`,
    body
  );
  return data;
}
