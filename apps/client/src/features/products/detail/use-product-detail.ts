import type { ProductDetailDto } from '@pim/dtos';
import { isAxiosError } from 'axios';
import { useEffect, useState } from 'react';

import { getProduct } from '../api/products-service';

type DetailState =
  | { status: 'loading' }
  | { status: 'not-found' }
  | { status: 'error' }
  | { status: 'ready'; product: ProductDetailDto };

/** 400 = id con formato inválido (ParseUUIDPipe): para el usuario es un producto que no existe. */
const NOT_FOUND_STATUSES = new Set([400, 404]);

function failureOf(error: unknown): DetailState {
  const status = isAxiosError(error) ? error.response?.status : undefined;
  const notFound = status !== undefined && NOT_FOUND_STATUSES.has(status);
  return { status: notFound ? 'not-found' : 'error' };
}

/**
 * Ficha de un producto. `reload` la vuelve a pedir (p. ej. tras añadir una variante)
 * y `patch` aplica un cambio local ya confirmado por el server (p. ej. la miniatura).
 */
export function useProductDetail(productId: string) {
  const [state, setState] = useState<DetailState>({ status: 'loading' });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    getProduct(productId, controller.signal)
      .then((product) => setState({ status: 'ready', product }))
      .catch((error: unknown) => {
        if (!controller.signal.aborted) setState(failureOf(error));
      });
    return () => controller.abort();
  }, [productId, version]);

  const patch = (changes: Partial<ProductDetailDto>) => {
    setState((current) =>
      current.status === 'ready'
        ? { status: 'ready', product: { ...current.product, ...changes } }
        : current
    );
  };

  return { state, reload: () => setVersion((v) => v + 1), patch };
}
