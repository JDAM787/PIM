import type { ProductDetailDto } from '@pim/dtos';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

import { AuditStamp } from '../components/audit-stamp';
import { ProductThumbnail } from '../components/product-thumbnail';
import { StatusBadge } from '../components/status-badge';
import { formatDateTime } from '../format-date-time';

function Fact({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 items-baseline gap-3 text-sm">
      <dt className="w-20 shrink-0 text-muted-foreground">{term}</dt>
      <dd className="min-w-0 truncate">{children}</dd>
    </div>
  );
}

/** Resumen del producto: arriba en móvil, columna lateral desde `lg`. */
export function ProductSummary({ product }: { product: ProductDetailDto }) {
  return (
    <section
      aria-label="Resumen del producto"
      className="flex flex-col gap-4 border-b bg-card p-3 sm:p-4 lg:w-72 lg:shrink-0 lg:overflow-y-auto lg:border-b-0 lg:border-r"
    >
      <div className="flex items-start gap-3 lg:flex-col">
        <ProductThumbnail
          url={product.thumbnailUrl}
          label={product.label || product.sku}
          className="h-16 w-16 rounded-lg lg:h-32 lg:w-32"
        />
        <div className="flex min-w-0 flex-col items-start gap-2">
          <h1 className="line-clamp-2 break-words font-medium">
            {product.label || product.sku}
          </h1>
          <StatusBadge status={product.status} />
        </div>
      </div>
      <dl className="flex flex-col gap-2">
        <Fact term="SKU">{product.sku}</Fact>
        {product.parent && (
          <Fact term="Padre">
            <Link
              to={`/products/${product.parent.id}`}
              className="text-primary underline-offset-4 hover:underline"
            >
              {product.parent.sku}
            </Link>
          </Fact>
        )}
        <Fact term="Modificado">
          <time dateTime={product.modifiedAt}>
            {formatDateTime(product.modifiedAt)}
          </time>
        </Fact>
        <Fact term="Creado">
          <AuditStamp at={product.createdAt} by={product.createdBy} />
        </Fact>
      </dl>
    </section>
  );
}
