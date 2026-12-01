import type { ProductListItemDto } from '@pim/dtos';

import { ProductThumbnail } from '../../components/product-thumbnail';
import { useProductImagesContext } from '../product-images-context';

interface ProductImageButtonProps {
  product: ProductListItemDto;
  className?: string;
}

/** Miniatura del catálogo que abre la galería de imágenes del producto. */
export function ProductImageButton({
  product,
  className,
}: ProductImageButtonProps) {
  const { openImages, thumbnailOf } = useProductImagesContext();
  const name = product.label || product.sku;

  return (
    <button
      type="button"
      onClick={() => openImages(product)}
      aria-label={`Imágenes de ${name}`}
      className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-md hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <ProductThumbnail
        url={thumbnailOf(product)}
        label={name}
        className={className}
      />
    </button>
  );
}
