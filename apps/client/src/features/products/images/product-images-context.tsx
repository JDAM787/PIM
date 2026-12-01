import type { ProductListItemDto } from '@pim/dtos';
import { createContext, type ReactNode, useContext, useState } from 'react';

import { ProductImagesSheet } from './components/product-images-sheet';

interface ProductImagesContextValue {
  openImages: (product: ProductListItemDto) => void;
  /** Miniatura vigente: la última principal elegida en esta sesión o la del listado. */
  thumbnailOf: (product: ProductListItemDto) => string | null;
}

const ProductImagesContext = createContext<ProductImagesContextValue | null>(
  null
);

/** Da acceso a la galería desde cualquier fila del catálogo (incluidas las variantes). */
export function ProductImagesProvider({ children }: { children: ReactNode }) {
  const [target, setTarget] = useState<ProductListItemDto | null>(null);
  const [thumbnails, setThumbnails] = useState<
    ReadonlyMap<string, string | null>
  >(() => new Map());

  const updateThumbnail = (productId: string, url: string | null) => {
    setThumbnails((previous) => new Map(previous).set(productId, url));
  };

  const value: ProductImagesContextValue = {
    openImages: setTarget,
    thumbnailOf: (product) =>
      thumbnails.has(product.id)
        ? thumbnails.get(product.id) ?? null
        : product.thumbnailUrl,
  };

  return (
    <ProductImagesContext.Provider value={value}>
      {children}
      <ProductImagesSheet
        product={target}
        onClose={() => setTarget(null)}
        onMainChange={updateThumbnail}
      />
    </ProductImagesContext.Provider>
  );
}

export function useProductImagesContext(): ProductImagesContextValue {
  const value = useContext(ProductImagesContext);
  if (!value) {
    throw new Error('useProductImagesContext requiere ProductImagesProvider');
  }
  return value;
}
