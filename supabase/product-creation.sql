-- Alta manual de productos.
-- Ejecutar una vez en el SQL Editor de Supabase. Es idempotente: se puede repetir.

-- Un SKU no se repite dentro de la cuenta. Si este paso falla, ya hay SKUs
-- duplicados: corrígelos y vuelve a ejecutar el script.
create unique index if not exists products_account_sku_key
  on public.products (account_id, sku);
