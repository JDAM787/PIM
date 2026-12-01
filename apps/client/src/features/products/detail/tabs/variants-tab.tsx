import type { ProductDetailDto, ProductListItemDto } from '@pim/dtos';
import { Package, Plus } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

import { Button } from '@/components/ui/button';

import { ProductThumbnail } from '../../components/product-thumbnail';
import { SkuChip } from '../../components/sku-chip';
import { StatusBadge } from '../../components/status-badge';
import { CreateProductDialog } from '../../create/create-product-dialog';
import { useProductList } from '../../hooks/use-product-list';
import { EmptyTab } from './empty-tab';

const VARIANTS_PAGE_SIZE = 50;

/** SKU sugerido para la siguiente variante: `<SKU padre>-V001`, `-V002`… */
function nextVariantSku(parentSku: string, position: number): string {
  return `${parentSku}-V${String(position).padStart(3, '0')}`;
}

function VariantRow({ variant }: { variant: ProductListItemDto }) {
  return (
    <li>
      <Link
        to={`/products/${variant.id}`}
        className="flex min-h-14 items-center gap-3 border-b px-3 py-2 hover:bg-accent/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ProductThumbnail
          url={variant.thumbnailUrl}
          label={variant.label || variant.sku}
          className="h-10 w-10"
        />
        <span className="flex min-w-0 flex-1 flex-col items-start gap-1">
          <SkuChip product={variant} />
          {variant.label && (
            <span className="max-w-full truncate text-sm">{variant.label}</span>
          )}
        </span>
        <StatusBadge status={variant.status} />
      </Link>
    </li>
  );
}

interface VariantListProps {
  product: ProductDetailDto;
  onVariantsChange: () => void;
}

function VariantList({ product, onVariantsChange }: VariantListProps) {
  const list = useProductList({
    parentId: product.id,
    limit: VARIANTS_PAGE_SIZE,
  });
  const [dialogOpen, setDialogOpen] = useState(false);

  const handleCreated = () => {
    setDialogOpen(false);
    list.reload();
    onVariantsChange();
  };

  // Sin la lista no sabemos qué SKU sigue: mejor no ofrecer el alta que sugerir uno ocupado.
  if (list.error) {
    return (
      <div className="flex flex-col items-center gap-4 pb-12">
        <EmptyTab icon={Package} title="Variantes del producto">
          No pudimos cargar las variantes. Intenta de nuevo.
        </EmptyTab>
        <Button variant="outline" className="h-11" onClick={list.reload}>
          Reintentar
        </Button>
      </div>
    );
  }

  const addButton = (
    <Button className="h-11 gap-2" onClick={() => setDialogOpen(true)}>
      <Plus className="h-4 w-4" aria-hidden />
      Añadir variante
    </Button>
  );

  return (
    <>
      {list.items.length === 0 ? (
        <div className="flex flex-col items-center gap-4 pb-12">
          <EmptyTab icon={Package} title="Variantes del producto">
            {list.loading
              ? 'Cargando variantes…'
              : 'Este producto no tiene variantes.'}
          </EmptyTab>
          {!list.loading && addButton}
        </div>
      ) : (
        <div className="flex flex-col gap-3 p-3 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-medium">
              {list.total === 1 ? '1 variante' : `${list.total} variantes`}
            </h2>
            {addButton}
          </div>
          <ul className="overflow-hidden rounded-lg border bg-card">
            {list.items.map((variant) => (
              <VariantRow key={variant.id} variant={variant} />
            ))}
          </ul>
          {list.nextCursor && (
            <Button
              variant="outline"
              className="h-11 self-center"
              disabled={list.loading}
              onClick={list.loadMore}
            >
              {list.loading ? 'Cargando…' : 'Cargar más'}
            </Button>
          )}
        </div>
      )}
      <CreateProductDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        parent={{ id: product.id, sku: product.sku, label: product.label }}
        suggestedSku={nextVariantSku(product.sku, list.total + 1)}
        onCreated={handleCreated}
      />
    </>
  );
}

/** Variantes del producto con alta rápida. Las variantes no tienen variantes propias. */
export function VariantsTab(props: VariantListProps) {
  if (props.product.level === 'variant') {
    return (
      <EmptyTab icon={Package} title="Esta es una variante">
        Las variantes no pueden tener variantes propias. Añádelas desde el
        producto padre.
      </EmptyTab>
    );
  }
  return <VariantList {...props} />;
}
