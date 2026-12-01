import type { ProductListItemDto } from '@pim/dtos';
import { Link } from 'react-router-dom';

import { cn } from '@/lib/utils';

interface ProductLinkProps {
  product: ProductListItemDto;
  className?: string;
}

/** Nombre del producto que abre su ficha. Sin nombre muestra el SKU. */
export function ProductLink({ product, className }: ProductLinkProps) {
  const text = product.label || product.sku;

  return (
    <Link
      to={`/products/${product.id}`}
      title={text}
      className={cn(
        'rounded-sm underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        className
      )}
    >
      {text}
    </Link>
  );
}
