import type { ProductDetailDto, ProductRefDto } from '@pim/dtos';
import { PRODUCT_LABEL_MAX_LENGTH, PRODUCT_SKU_MAX_LENGTH } from '@pim/dtos';
import { Info, SquarePlus } from 'lucide-react';
import { type FormEvent, useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';

import {
  type CreateMode,
  useCreateProductForm,
} from './use-create-product-form';

const SKU_ID = 'create-product-sku';
const LABEL_ID = 'create-product-label';
const FAMILY_ID = 'create-product-family';
const ERROR_ID = 'create-product-error';

/** Familia: visible como en el diseño, pero sin datos hasta que exista el módulo. */
function FamilyField() {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={FAMILY_ID} className="text-muted-foreground">
        Familia
      </Label>
      <Select disabled>
        <SelectTrigger id={FAMILY_ID} className="h-11">
          <SelectValue placeholder="Próximamente" />
        </SelectTrigger>
      </Select>
      <p className="flex gap-2 rounded-md bg-primary/10 p-3 text-sm text-foreground">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
        Las familias agrupan productos similares y las variantes heredan los
        valores del producto padre.
      </p>
    </div>
  );
}

interface CreateProductFormProps {
  parent?: ProductRefDto;
  initialSku: string;
  onCreated: (product: ProductDetailDto, mode: CreateMode) => void;
}

function CreateProductForm({
  parent,
  initialSku,
  onCreated,
}: CreateProductFormProps) {
  const form = useCreateProductForm({
    initialSku,
    parentId: parent?.id,
    onCreated,
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void form.submit('close');
  };

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="flex min-h-0 flex-1 flex-col"
    >
      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 py-5 sm:px-6">
        <div className="flex flex-col gap-2">
          <Label htmlFor={SKU_ID} className="text-muted-foreground">
            SKU{' '}
            <span className="text-destructive" aria-hidden>
              *
            </span>
          </Label>
          <Input
            id={SKU_ID}
            autoFocus
            required
            autoComplete="off"
            maxLength={PRODUCT_SKU_MAX_LENGTH}
            value={form.sku}
            onChange={(event) => form.setSku(event.target.value)}
            aria-invalid={form.error !== null}
            aria-describedby={form.error ? ERROR_ID : undefined}
            className="h-11"
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor={LABEL_ID} className="text-muted-foreground">
            Nombre
          </Label>
          <Input
            id={LABEL_ID}
            autoComplete="off"
            maxLength={PRODUCT_LABEL_MAX_LENGTH}
            value={form.label}
            onChange={(event) => form.setLabel(event.target.value)}
            className="h-11"
          />
        </div>
        {!parent && (
          <>
            <Separator />
            <FamilyField />
          </>
        )}
        {form.error && (
          <p id={ERROR_ID} role="alert" className="text-sm text-destructive">
            {form.error}
          </p>
        )}
      </div>

      <footer className="flex flex-col gap-2 border-t px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        {parent ? (
          <p className="truncate text-sm text-muted-foreground">
            Variante de {parent.sku}
            {parent.label && ` - ${parent.label}`}
          </p>
        ) : (
          <Button
            type="button"
            variant="outline"
            className="h-11 gap-2"
            disabled={form.submitting}
            onClick={() => void form.submit('another')}
          >
            <SquarePlus className="h-4 w-4" aria-hidden />
            Añadir y crear otro
          </Button>
        )}
        <div className="flex gap-2 sm:justify-end">
          <DialogClose asChild>
            <Button type="button" variant="outline" className="h-11 flex-1">
              Cancelar
            </Button>
          </DialogClose>
          <Button
            type="submit"
            className="h-11 flex-1"
            disabled={form.submitting}
          >
            {form.submitting ? 'Guardando…' : 'Añadir'}
          </Button>
        </div>
      </footer>
    </form>
  );
}

interface CreateProductDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Si viene, el producto se crea como variante de este padre. */
  parent?: ProductRefDto;
  /** SKU sugerido al abrir el formulario. */
  suggestedSku?: string;
  onCreated: (product: ProductDetailDto, mode: CreateMode) => void;
}

/** Alta manual de un producto o de una variante (pantalla completa en móvil). */
export function CreateProductDialog({
  open,
  onOpenChange,
  parent,
  suggestedSku = '',
  onCreated,
}: CreateProductDialogProps) {
  // Cada alta con "crear otro" monta un formulario limpio.
  const [formKey, setFormKey] = useState(0);
  const [lastCreated, setLastCreated] = useState<string | null>(null);

  const handleOpenChange = (next: boolean) => {
    if (!next) setLastCreated(null);
    onOpenChange(next);
  };

  const handleCreated = (product: ProductDetailDto, mode: CreateMode) => {
    if (mode === 'another') {
      setLastCreated(product.sku);
      setFormKey((key) => key + 1);
    }
    onCreated(product, mode);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <header className="border-b px-4 py-4 pr-14 sm:px-6">
          <DialogTitle className="text-base sm:text-lg">
            {parent ? 'Añadir variante' : 'Nuevo producto'}
          </DialogTitle>
          <DialogDescription>
            {lastCreated
              ? `Se creó ${lastCreated}. Puedes añadir otro.`
              : parent
              ? 'La variante necesita su propio SKU.'
              : 'Crea el producto a mano con su SKU.'}
          </DialogDescription>
        </header>
        <CreateProductForm
          key={formKey}
          parent={parent}
          initialSku={suggestedSku}
          onCreated={handleCreated}
        />
      </DialogContent>
    </Dialog>
  );
}
