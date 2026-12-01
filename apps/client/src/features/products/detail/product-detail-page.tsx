import type { ProductDetailDto } from '@pim/dtos';
import { ChevronLeft } from 'lucide-react';
import { Link, Navigate, useParams } from 'react-router-dom';

import { ProductGallery } from '../images/components/product-gallery';
import { ProductSummary } from './product-summary';
import { ProductTabNav } from './product-tabs-nav';
import {
  DEFAULT_PRODUCT_TAB,
  isProductTab,
  type ProductTabId,
} from './product-tabs';
import { EmptyTab } from './tabs/empty-tab';
import { placeholderTabs } from './tabs/placeholder-tabs';
import { VariantsTab } from './tabs/variants-tab';
import { useProductDetail } from './use-product-detail';

type DetailControls = ReturnType<typeof useProductDetail>;

function PageStatus({ children }: { children: string }) {
  return (
    <p className="px-4 py-10 text-center text-sm text-muted-foreground">
      {children}
    </p>
  );
}

interface TabPanelProps {
  tab: ProductTabId;
  product: ProductDetailDto;
  controls: DetailControls;
}

function TabPanel({ tab, product, controls }: TabPanelProps) {
  if (tab === 'assets') {
    return (
      <ProductGallery
        productId={product.id}
        onMainChange={(url) => controls.patch({ thumbnailUrl: url })}
        gridClassName="sm:grid-cols-3 xl:grid-cols-5"
      />
    );
  }
  if (tab === 'variants') {
    return <VariantsTab product={product} onVariantsChange={controls.reload} />;
  }
  const placeholder = placeholderTabs[tab];
  if (!placeholder) return null;
  return (
    <EmptyTab icon={placeholder.icon} title={placeholder.title}>
      {placeholder.text}
    </EmptyTab>
  );
}

function ProductDetail({
  productId,
  tab,
}: {
  productId: string;
  tab: ProductTabId;
}) {
  const controls = useProductDetail(productId);
  const { state } = controls;

  if (state.status === 'loading')
    return <PageStatus>Cargando producto…</PageStatus>;
  if (state.status === 'not-found')
    return <PageStatus>No encontramos este producto.</PageStatus>;
  if (state.status === 'error') {
    return (
      <PageStatus>No pudimos cargar el producto. Intenta de nuevo.</PageStatus>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
      <ProductSummary product={state.product} />
      <div className="flex min-w-0 flex-1 flex-col lg:min-h-0">
        <ProductTabNav productId={productId} />
        <section
          aria-label="Contenido de la pestaña"
          className="flex flex-1 flex-col lg:min-h-0 lg:overflow-y-auto"
        >
          <TabPanel tab={tab} product={state.product} controls={controls} />
        </section>
      </div>
    </div>
  );
}

/** Ficha de producto: `/products/:productId/:tab`. Sin pestaña válida abre Atributos. */
export function ProductDetailPage() {
  const { productId = '', tab } = useParams();

  if (!isProductTab(tab)) {
    return (
      <Navigate to={`/products/${productId}/${DEFAULT_PRODUCT_TAB}`} replace />
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-card/40">
      <div className="flex items-center px-1 py-1 sm:px-2">
        <Link
          to="/products"
          className="flex h-11 items-center gap-1 rounded-md px-2 text-sm text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden />
          Todos los productos
        </Link>
      </div>
      <ProductDetail key={productId} productId={productId} tab={tab} />
    </div>
  );
}
