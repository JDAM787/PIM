import type { ProductListItemDto, ProductListQueryDto } from '@pim/dtos';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

import { createProduct, listProducts } from './api/products-service';
import { listProductImages } from './images/product-images-service';
import { ProductsPage } from './products-page';

vi.mock('./api/products-service', () => ({
  listProducts: vi.fn(),
  createProduct: vi.fn(),
}));
vi.mock('./images/product-images-service', () => ({
  listProductImages: vi.fn(),
}));

function product(
  overrides: Partial<ProductListItemDto> & Pick<ProductListItemDto, 'id'>
): ProductListItemDto {
  return {
    sku: `SKU-${overrides.id}`,
    label: `Producto ${overrides.id}`,
    thumbnailUrl: null,
    status: 'completed',
    level: 'standalone',
    parentId: null,
    variantCount: 0,
    categories: [],
    modifiedAt: '2026-11-30T10:00:00.000Z',
    modifiedBy: null,
    createdAt: '2026-11-01T10:00:00.000Z',
    createdBy: null,
    ...overrides,
  };
}

const parent = product({
  id: 'p1',
  label: 'Camiseta básica',
  level: 'parent',
  variantCount: 2,
});
const variants = [1, 2].map((n) =>
  product({
    id: `p1-v${n}`,
    label: `Camiseta básica · variante ${n}`,
    level: 'variant',
    parentId: 'p1',
  })
);

function mockViewport(desktop: boolean) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: desktop,
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
}

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/products']}>
      <Routes>
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/products/:productId" element={<p>Ficha abierta</p>} />
      </Routes>
    </MemoryRouter>
  );
}

const created = {
  id: 'new-1',
  sku: 'NUEVO-1',
  label: 'Nuevo',
  thumbnailUrl: null,
  status: 'draft' as const,
  level: 'standalone' as const,
  parent: null,
  variantCount: 0,
  modifiedAt: '2026-12-01T10:00:00.000Z',
  createdAt: '2026-12-01T10:00:00.000Z',
  createdBy: null,
};

async function openCreateDialog() {
  mockViewport(false);
  renderPage();
  fireEvent.click(
    await screen.findByRole('button', { name: 'Nuevo producto' })
  );
  return screen.findByRole('dialog', { name: 'Nuevo producto' });
}

describe('ProductsPage', () => {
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
    vi.mocked(listProducts).mockImplementation(
      async (query: ProductListQueryDto = {}) => {
        const items = query.parentId ? variants : [parent];
        return { items, total: items.length, nextCursor: null };
      }
    );
    vi.mocked(listProductImages).mockResolvedValue([
      {
        id: 'img-1',
        url: 'https://example.test/frente.webp',
        filename: 'frente.webp',
        mimeType: 'image/webp',
        sizeBytes: 1024,
        isMain: true,
        position: 0,
        createdAt: '2026-11-30T10:00:00.000Z',
      },
    ]);
  });

  it('en escritorio muestra la tabla y despliega variantes', async () => {
    mockViewport(true);
    renderPage();
    expect(await screen.findByRole('table')).toBeTruthy();
    expect(screen.getByRole('complementary', { name: 'Filtros' })).toBeTruthy();

    fireEvent.click(
      screen.getByRole('button', { name: 'Mostrar 2 variantes' })
    );
    expect(await screen.findAllByText(/variante 1$/)).not.toHaveLength(0);
  });

  it('en móvil muestra tarjetas y oculta los filtros', async () => {
    mockViewport(false);
    renderPage();
    expect(await screen.findAllByRole('article')).not.toHaveLength(0);
    expect(screen.queryByRole('table')).toBeNull();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('abre la galería del producto desde su miniatura', async () => {
    mockViewport(false);
    renderPage();
    fireEvent.click(
      await screen.findByRole('button', { name: 'Imágenes de Camiseta básica' })
    );
    expect(await screen.findByRole('dialog')).toBeTruthy();
    expect(await screen.findByText('Principal')).toBeTruthy();
    expect(listProductImages).toHaveBeenCalledWith('p1', expect.anything());
  });

  it('crea un producto y abre su ficha', async () => {
    vi.mocked(createProduct).mockResolvedValue(created);
    await openCreateDialog();

    fireEvent.change(screen.getByLabelText(/SKU/), {
      target: { value: '  NUEVO-1 ' },
    });
    fireEvent.change(screen.getByLabelText('Nombre'), {
      target: { value: 'Nuevo' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Añadir' }));

    expect(await screen.findByText('Ficha abierta')).toBeTruthy();
    expect(createProduct).toHaveBeenCalledWith({
      sku: 'NUEVO-1',
      label: 'Nuevo',
      parentId: undefined,
    });
  });

  it('con "Añadir y crear otro" limpia el formulario y refresca el listado', async () => {
    vi.mocked(createProduct).mockResolvedValue(created);
    await openCreateDialog();
    const callsBefore = vi.mocked(listProducts).mock.calls.length;

    fireEvent.change(screen.getByLabelText(/SKU/), {
      target: { value: 'NUEVO-1' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: 'Añadir y crear otro' })
    );

    expect(await screen.findByText(/Se creó NUEVO-1/)).toBeTruthy();
    expect(screen.getByLabelText<HTMLInputElement>(/SKU/).value).toBe('');
    await waitFor(() =>
      expect(vi.mocked(listProducts).mock.calls.length).toBeGreaterThan(
        callsBefore
      )
    );
  });

  it('no envía sin SKU y deja la familia deshabilitada', async () => {
    await openCreateDialog();

    expect(screen.getByLabelText('Familia')).toHaveProperty('disabled', true);
    fireEvent.click(screen.getByRole('button', { name: 'Añadir' }));

    expect(await screen.findByRole('alert')).toHaveProperty(
      'textContent',
      'El SKU es obligatorio.'
    );
    expect(createProduct).not.toHaveBeenCalled();
  });
});
