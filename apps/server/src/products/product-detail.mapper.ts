import type { ProductDetailDto, ProductRefDto } from '@pim/dtos';

import {
  type ProductListRow,
  toCreator,
  toLevel,
  toListStatus,
} from './product-list.mapper';

/** Fila cruda de la ficha (alias de columnas de `ProductDetailService`). */
export interface ProductDetailRow
  extends Omit<
    ProductListRow,
    'category_name' | 'parent_category_name' | 'sort_key'
  > {
  parent_sku: string | null;
  parent_name: string | null;
}

function toParent(row: ProductDetailRow): ProductRefDto | null {
  if (!row.parent_id || row.parent_sku === null) return null;
  return {
    id: row.parent_id,
    sku: row.parent_sku,
    label: row.parent_name ?? '',
  };
}

export function toDetail(
  row: ProductDetailRow,
  publicUrl: (path: string) => string
): ProductDetailDto {
  return {
    id: row.id,
    sku: row.sku,
    label: row.name,
    thumbnailUrl: row.main_image_path ? publicUrl(row.main_image_path) : null,
    status: toListStatus(row.status),
    level: toLevel(row),
    parent: toParent(row),
    variantCount: row.variant_count,
    modifiedAt: row.updated_at.toISOString(),
    createdAt: row.created_at.toISOString(),
    createdBy: toCreator(row),
  };
}
