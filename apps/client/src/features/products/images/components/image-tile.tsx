import type { ProductImageDto } from '@pim/dtos';
import { Star, Trash2 } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface ImageTileProps {
  image: ProductImageDto;
  busy: boolean;
  onMakeMain: () => void;
  onRemove: () => void;
}

function MainBadge() {
  return (
    <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-md bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">
      <Star className="h-3 w-3 fill-current" aria-hidden="true" />
      Principal
    </span>
  );
}

function ConfirmRemove({
  busy,
  onConfirm,
  onCancel,
}: {
  busy: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <>
      <Button
        variant="destructive"
        className="h-11 flex-1 px-2"
        disabled={busy}
        onClick={onConfirm}
      >
        Eliminar
      </Button>
      <Button
        variant="outline"
        className="h-11 flex-1 px-2"
        disabled={busy}
        onClick={onCancel}
      >
        Cancelar
      </Button>
    </>
  );
}

function TileActions({
  image,
  busy,
  onMakeMain,
  onAskRemove,
}: Omit<ImageTileProps, 'onRemove'> & { onAskRemove: () => void }) {
  return (
    <>
      {image.isMain ? (
        <span className="flex-1 px-2 text-xs text-muted-foreground">
          Se ve en el catálogo
        </span>
      ) : (
        <Button
          variant="ghost"
          className="h-11 min-w-0 flex-1 px-2 text-xs sm:text-sm"
          aria-label={`Hacer principal ${image.filename}`}
          disabled={busy}
          onClick={onMakeMain}
        >
          <span className="truncate">Hacer principal</span>
        </Button>
      )}
      <Button
        variant="ghost"
        size="icon"
        className="h-11 w-11 shrink-0"
        aria-label={`Eliminar ${image.filename}`}
        disabled={busy}
        onClick={onAskRemove}
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </>
  );
}

/** Imagen de la galería. Borrar es definitivo, así que pide confirmación. */
export function ImageTile({
  image,
  busy,
  onMakeMain,
  onRemove,
}: ImageTileProps) {
  const [confirming, setConfirming] = useState(false);

  return (
    <li
      className={cn(
        'flex flex-col overflow-hidden rounded-lg border bg-card',
        image.isMain && 'ring-2 ring-primary',
        busy && 'opacity-60'
      )}
    >
      <div className="relative aspect-square bg-muted">
        <img
          src={image.url}
          alt={image.filename}
          loading="lazy"
          className="h-full w-full object-cover"
        />
        {image.isMain && <MainBadge />}
      </div>
      <div className="flex items-center gap-1 p-1">
        {confirming ? (
          <ConfirmRemove
            busy={busy}
            onConfirm={onRemove}
            onCancel={() => setConfirming(false)}
          />
        ) : (
          <TileActions
            image={image}
            busy={busy}
            onMakeMain={onMakeMain}
            onAskRemove={() => setConfirming(true)}
          />
        )}
      </div>
    </li>
  );
}
