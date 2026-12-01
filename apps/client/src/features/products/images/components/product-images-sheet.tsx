import type { ProductListItemDto } from '@pim/dtos';

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from '@/components/ui/sheet';

import {
  type MainImageListener,
  type ProductImagesState,
  useProductImages,
} from '../use-product-images';
import { ImageDropzone } from './image-dropzone';
import { ImageTile } from './image-tile';

function Notices({ notices }: { notices: string[] }) {
  if (notices.length === 0) return null;
  return (
    <ul
      role="alert"
      className="space-y-1 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive"
    >
      {notices.map((notice) => (
        <li key={notice}>{notice}</li>
      ))}
    </ul>
  );
}

function ImageGrid({ state }: { state: ProductImagesState }) {
  if (state.loading) {
    return <p className="text-sm text-muted-foreground">Cargando imágenes…</p>;
  }
  if (state.images.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Este producto aún no tiene imágenes. La primera que subas será la
        principal.
      </p>
    );
  }
  return (
    <ul aria-label="Imágenes del producto" className="grid grid-cols-2 gap-3">
      {state.images.map((image) => (
        <ImageTile
          key={image.id}
          image={image}
          busy={state.busyId === image.id}
          onMakeMain={() => void state.makeMain(image.id)}
          onRemove={() => void state.remove(image.id)}
        />
      ))}
    </ul>
  );
}

function Gallery({
  productId,
  onMainChange,
}: {
  productId: string;
  onMainChange: MainImageListener;
}) {
  const state = useProductImages(productId, onMainChange);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4">
      <ImageDropzone
        disabled={!state.canUpload}
        uploading={state.uploading}
        onFiles={(files) => void state.upload(files)}
      />
      <Notices notices={state.notices} />
      <ImageGrid state={state} />
    </div>
  );
}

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
            {product?.label}
          </SheetDescription>
        </header>
        {product && (
          <Gallery
            key={product.id}
            productId={product.id}
            onMainChange={(url) => onMainChange(product.id, url)}
          />
        )}
      </SheetContent>
    </Sheet>
  );
}
