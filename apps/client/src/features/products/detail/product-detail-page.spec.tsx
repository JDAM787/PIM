import type { ProductDetailDto, ProductListItemDto } from '@pim/dtos';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

import {
  createProduct,
  getProduct,
  listProducts,
} from '../api/products-service';
import { listProductImages } from '../images/product-images-service';
import { ProductDetailPage } from './product-detail-page';

vi.mock('../api/products-service', () => ({
  getProduct: vi.fn(),
  listProducts: vi.fn(),
  createProduct: vi.fn(),
}));
vi.mock('../images/product-images-service', () => ({
  listProductImages: vi.fn(),
}));

const product: ProductDetailDto = {
  id: 'p1',
  sku: 'CAM-01',
  label: 'Camiseta básica',
  thumbnailUrl: null,
  status: 'draft',
  level: 'standalone',
  parent: null,
  variantCount: 0,
  modifiedAt: '2026-12-01T10:00:00.000Z',
  createdAt: '2026-12-01T10:00:00.000Z',
  createdBy: null,
};

const variant: ProductListItemDto = {
  id: 'v1',
  sku: 'CAM-01-V001',
  label: 'Camiseta básica S',
  thumbnailUrl: null,
  status: 'draft',
  level: 'variant',
  parentId: 'p1',
  variantCount: 0,
  categories: [],
  modifiedAt: '2026-12-01T10:00:00.000Z',
  modifiedBy: null,
  createdAt: '2026-12-01T10:00:00.000Z',
  createdBy: null,
};

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/products/:productId" element={<ProductDetailPage />} />
        <Route
          path="/products/:productId/:tab"
          element={<ProductDetailPage />}
        />
      </Routes>
    </MemoryRouter>
  );
}

describe('ProductDetailPage', () => {
  beforeAll(() => {
    // jsdom no implementa ResizeObserver y los primitivos de Radix lo usan.
    globalThis.ResizeObserver ??= class {
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
    };
  });

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getProduct).mockResolvedValue(product);
    vi.mocked(listProducts).mockResolvedValue({
      items: [],
      total: 0,
      nextCursor: null,
    });
    vi.mocked(listProductImages).mockResolvedValue([]);
  });

  it('sin pestaña abre Atributos con el resumen del producto', async () => {
    renderAt('/products/p1');

    expect(
      await screen.findByRole('heading', { name: 'Camiseta básica' })
    ).toBeTruthy();
    expect(screen.getByText('CAM-01')).toBeTruthy();
    expect(
      screen
        .getByRole('link', { name: 'Atributos' })
        .getAttribute('aria-current')
    ).toBe('page');
  });

  it('la pestaña Imágenes reutiliza la galería del producto', async () => {
    renderAt('/products/p1/assets');

    expect(await screen.findByText(/aún no tiene imágenes/)).toBeTruthy();
    expect(listProductImages).toHaveBeenCalledWith('p1', expect.anything());
  });

  it('añade una variante con el SKU sugerido y refresca la ficha', async () => {
    vi.mocked(createProduct).mockResolvedValue({
      ...product,
      id: 'v1',
      sku: 'CAM-01-V001',
      level: 'variant',
    });
    renderAt('/products/p1/variants');

    fireEvent.click(
      await screen.findByRole('button', { name: 'Añadir variante' })
    );
    const sku = await screen.findByLabelText<HTMLInputElement>(/SKU/);
    expect(sku.value).toBe('CAM-01-V001');
    expect(
      screen.getByText('Variante de CAM-01 - Camiseta básica')
    ).toBeTruthy();
    expect(screen.queryByLabelText('Familia')).toBeNull();

    vi.mocked(listProducts).mockResolvedValue({
      items: [variant],
      total: 1,
      nextCursor: null,
    });
    fireEvent.click(screen.getByRole('button', { name: 'Añadir' }));

    expect(await screen.findByText('Camiseta básica S')).toBeTruthy();
    expect(createProduct).toHaveBeenCalledWith({
      sku: 'CAM-01-V001',
      label: undefined,
      parentId: 'p1',
    });
    await waitFor(() => expect(getProduct).toHaveBeenCalledTimes(2));
  });

  it('avisa cuando el producto no existe', async () => {
    vi.mocked(getProduct).mockRejectedValue(new Error('boom'));
    renderAt('/products/p1');

    expect(
      await screen.findByText(
        'No pudimos cargar el producto. Intenta de nuevo.'
      )
    ).toBeTruthy();
  });
});
