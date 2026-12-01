import type { ProductListItemDto } from '@pim/dtos';

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from '@/components/ui/sheet';

import { ProductGallery } from './product-gallery';

interface ProductImagesSheetProps {
  product: ProductListItemDto | null;
  onClose: () => void;
  onMainChange: (productId: string, url: string | null) => void;
}

/** Panel lateral con la galería del producto (pantalla completa en móvil). */
export function ProductImagesSheet({
  product,
  onClose,
  onMainChange,
}: ProductImagesSheetProps) {
  return (
    <Sheet
      open={product !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <SheetContent className="gap-0 p-0 sm:max-w-md">
        <header className="border-b px-4 py-3 pr-14">
          <SheetTitle className="text-base">Imágenes</SheetTitle>
          <SheetDescription className="truncate">
            {product && (product.label || product.sku)}
          </SheetDescription>
        </header>
        {product && (
          <ProductGallery
            key={product.id}
            productId={product.id}
            onMainChange={(url) => onMainChange(product.id, url)}
          />
        )}
      </SheetContent>
    </Sheet>
  );
}
