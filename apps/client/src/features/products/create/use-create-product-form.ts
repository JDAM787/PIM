import type { ProductDetailDto } from '@pim/dtos';
import { useState } from 'react';

import { createProduct } from '../api/products-service';
import { createErrorMessage } from './create-error-message';

/** `close`: guardar y cerrar. `another`: guardar y dejar el formulario listo para otro. */
export type CreateMode = 'close' | 'another';

interface CreateProductFormOptions {
  initialSku: string;
  parentId?: string;
  onCreated: (product: ProductDetailDto, mode: CreateMode) => void;
}

/** Estado y envío del formulario de alta (SKU obligatorio, nombre opcional). */
export function useCreateProductForm({
  initialSku,
  parentId,
  onCreated,
}: CreateProductFormOptions) {
  const [sku, setSku] = useState(initialSku);
  const [label, setLabel] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const submit = async (mode: CreateMode) => {
    const trimmedSku = sku.trim();
    if (!trimmedSku) {
      setError('El SKU es obligatorio.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const product = await createProduct({
        sku: trimmedSku,
        label: label.trim() || undefined,
        parentId,
      });
      onCreated(product, mode);
    } catch (cause) {
      setError(createErrorMessage(cause));
      setSubmitting(false);
    }
  };

  return { sku, setSku, label, setLabel, error, submitting, submit };
}
