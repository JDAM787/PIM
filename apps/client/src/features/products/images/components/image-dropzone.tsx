import { ImagePlus } from 'lucide-react';
import { type DragEvent, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

import { IMAGE_ACCEPT } from '../validate-image-files';

interface ImageDropzoneProps {
  disabled: boolean;
  uploading: number;
  onFiles: (files: File[]) => void;
}

/** Zona para soltar imágenes; en móvil el botón abre la galería o la cámara. */
export function ImageDropzone({
  disabled,
  uploading,
  onFiles,
}: ImageDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!disabled) setDragging(true);
  };

  // Pasar sobre el botón o el texto también dispara dragleave: solo se apaga al salir del recuadro.
  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    const next = event.relatedTarget;
    if (next instanceof Node && event.currentTarget.contains(next)) return;
    setDragging(false);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    if (!disabled) onFiles(Array.from(event.dataTransfer.files));
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        'flex flex-col items-center gap-3 rounded-lg border-2 border-dashed px-4 py-6 text-center transition-colors',
        dragging && 'border-primary bg-primary/5',
        disabled && 'opacity-60'
      )}
    >
      <ImagePlus className="h-8 w-8 text-muted-foreground" aria-hidden="true" />
      <p className="text-sm text-muted-foreground">
        <span className="sm:hidden">Elige fotos de tu galería o cámara.</span>
        <span className="hidden sm:inline">
          Arrastra imágenes aquí o elígelas desde tu equipo.
        </span>
      </p>
      <Button
        type="button"
        className="h-11"
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
      >
        Elegir imágenes
      </Button>
      <p className="text-xs text-muted-foreground">
        JPG, PNG, WebP o AVIF · hasta 10 MB cada una
      </p>
      {uploading > 0 && (
        <p role="status" className="text-sm font-medium">
          Subiendo {uploading} {uploading === 1 ? 'imagen' : 'imágenes'}…
        </p>
      )}
      <input
        ref={inputRef}
        type="file"
        accept={IMAGE_ACCEPT}
        multiple
        hidden
        aria-label="Elegir imágenes"
        onChange={(event) => {
          onFiles(Array.from(event.target.files ?? []));
          event.target.value = '';
        }}
      />
    </div>
  );
}
