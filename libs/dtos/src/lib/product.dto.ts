/** Estado editorial de un producto. */
export type ProductStatus = 'draft' | 'completed';

/**
 * Nivel en la jerarquía de producto:
 * - `parent`: agrupa variantes.
 * - `variant`: hija de un `parent`.
 * - `standalone`: producto simple, sin variantes.
 */
export type ProductLevel = 'parent' | 'variant' | 'standalone';

/** Resumen de usuario para mostrar autoría (avatar + nombre). */
export interface UserSummaryDto {
  id: string;
  name: string;
  initials: string;
}

/** Fila del listado de productos. Las fechas van en ISO 8601. */
export interface ProductListItemDto {
  id: string;
  sku: string;
  label: string;
  thumbnailUrl: string | null;
  status: ProductStatus;
  level: ProductLevel;
  parentId: string | null;
  variantCount: number;
  categories: string[];
  modifiedAt: string;
  /** `null` cuando el cambio lo hizo el sistema (importación, automatización). */
  modifiedBy: UserSummaryDto | null;
  createdAt: string;
  createdBy: UserSummaryDto | null;
}

export type ProductSortField = 'modifiedAt' | 'createdAt' | 'label';

/** `all` = productos de primer nivel (padres y simples), sin variantes sueltas. */
export type ProductLevelFilter = 'all' | 'parent' | 'variant';

export interface ProductListQueryDto {
  status?: ProductStatus;
  level?: ProductLevelFilter;
  /** Si viene, devuelve solo las variantes de ese padre e ignora `level`. */
  parentId?: string;
  /** Busca en SKU y nombre, sin distinguir mayúsculas. */
  search?: string;
  sort?: ProductSortField;
  cursor?: string;
  limit?: number;
}

/** Página de resultados con paginación por cursor. */
export interface ProductListResponseDto {
  items: ProductListItemDto[];
  total: number;
  nextCursor: string | null;
}

/** Límites de longitud compartidos por el formulario y la validación del server. */
export const PRODUCT_SKU_MAX_LENGTH = 100;
export const PRODUCT_LABEL_MAX_LENGTH = 255;

/** Alta manual de un producto. Con `parentId` se crea como variante de ese producto. */
export interface CreateProductDto {
  sku: string;
  label?: string;
  parentId?: string;
}

/** Referencia corta a otro producto (p. ej. el padre de una variante). */
export interface ProductRefDto {
  id: string;
  sku: string;
  label: string;
}

/** Ficha de un producto. Las fechas van en ISO 8601. */
export interface ProductDetailDto {
  id: string;
  sku: string;
  label: string;
  thumbnailUrl: string | null;
  status: ProductStatus;
  level: ProductLevel;
  parent: ProductRefDto | null;
  variantCount: number;
  modifiedAt: string;
  createdAt: string;
  createdBy: UserSummaryDto | null;
}
