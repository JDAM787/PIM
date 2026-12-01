import type {
  ProductLevel,
  ProductListItemDto,
  ProductStatus,
  UserSummaryDto,
} from '@pim/dtos';

import { ProductStatus as DbProductStatus } from '../entities/product.entity';

/** Fila cruda del listado (alias de columnas de `ProductsService`). */
export interface ProductListRow {
  id: string;
  sku: string;
  name: string;
  status: DbProductStatus;
  parent_id: string | null;
  created_at: Date;
  updated_at: Date;
  category_name: string | null;
  parent_category_name: string | null;
  creator_id: string | null;
  creator_name: string | null;
  creator_email: string | null;
  main_image_path: string | null;
  variant_count: number;
  sort_key: string;
}

/**
 * El catálogo muestra dos estados: solo lo publicado cuenta como completado;
 * borrador, en revisión y archivado se ven como borrador.
 */
function toListStatus(status: DbProductStatus): ProductStatus {
  return status === DbProductStatus.PUBLISHED ? 'completed' : 'draft';
}

function toLevel(row: ProductListRow): ProductLevel {
  if (row.parent_id) return 'variant';
  return row.variant_count > 0 ? 'parent' : 'standalone';
}

function initialsOf(name: string): string {
  const [first = '', second = ''] = name.trim().split(/\s+/);
  return (first.charAt(0) + second.charAt(0)).toUpperCase() || 'U';
}

function toCreator(row: ProductListRow): UserSummaryDto | null {
  if (!row.creator_id) return null;
  const name = row.creator_name ?? row.creator_email ?? 'Usuario';
  return { id: row.creator_id, name, initials: initialsOf(name) };
}

export function toListItem(
  row: ProductListRow,
  publicUrl: (path: string) => string
): ProductListItemDto {
  return {
    id: row.id,
    sku: row.sku,
    label: row.name,
    thumbnailUrl: row.main_image_path ? publicUrl(row.main_image_path) : null,
    status: toListStatus(row.status),
    level: toLevel(row),
    parentId: row.parent_id,
    variantCount: row.variant_count,
    categories: [row.category_name, row.parent_category_name].filter(
      (name): name is string => name !== null
    ),
    modifiedAt: row.updated_at.toISOString(),
    // La tabla `products` aún no guarda quién hizo el último cambio.
    modifiedBy: null,
    createdAt: row.created_at.toISOString(),
    createdBy: toCreator(row),
  };
}
