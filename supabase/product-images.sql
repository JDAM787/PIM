-- Módulo de imágenes de productos y listado del catálogo.
-- Ejecutar una vez en el SQL Editor de Supabase. Es idempotente: se puede repetir.

-- Bucket público: las miniaturas del catálogo se sirven por URL pública.
-- Los límites coinciden con PRODUCT_IMAGE_MIME_TYPES y MAX_PRODUCT_IMAGE_BYTES de @pim/dtos.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Como mucho una imagen principal por producto.
create unique index if not exists assets_one_main_per_product
  on public.assets (product_id)
  where is_main;

-- Galería de un producto ordenada.
create index if not exists assets_product_position_idx
  on public.assets (product_id, position);

-- Búsqueda de imágenes huérfanas (OrphanImageSweeper) y registro idempotente.
create index if not exists assets_storage_path_idx
  on public.assets (storage_path);

-- Listado del catálogo con paginación por keyset (un índice por cada orden).
create index if not exists products_account_updated_idx
  on public.products (account_id, updated_at desc, id desc);
create index if not exists products_account_created_idx
  on public.products (account_id, created_at desc, id desc);
create index if not exists products_account_name_idx
  on public.products (account_id, name, id);
create index if not exists products_parent_idx
  on public.products (parent_id);
