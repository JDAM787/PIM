import type { ProductListQueryDto, ProductListResponseDto } from '@pim/dtos';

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
