import type { ProductListItemDto, ProductListQueryDto } from '@pim/dtos';
import { fireEvent, render, screen } from '@testing-library/react';

import { listProducts } from './api/products-service';
import { listProductImages } from './images/product-images-service';
import { ProductsPage } from './products-page';

vi.mock('./api/products-service', () => ({ listProducts: vi.fn() }));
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
    render(<ProductsPage />);
    expect(await screen.findByRole('table')).toBeTruthy();
    expect(screen.getByRole('complementary', { name: 'Filtros' })).toBeTruthy();

    fireEvent.click(
      screen.getByRole('button', { name: 'Mostrar 2 variantes' })
    );
    expect(await screen.findAllByText(/variante 1$/)).not.toHaveLength(0);
  });

  it('en móvil muestra tarjetas y oculta los filtros', async () => {
    mockViewport(false);
    render(<ProductsPage />);
    expect(await screen.findAllByRole('article')).not.toHaveLength(0);
    expect(screen.queryByRole('table')).toBeNull();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('abre la galería del producto desde su miniatura', async () => {
    mockViewport(false);
    render(<ProductsPage />);
    fireEvent.click(
      await screen.findByRole('button', { name: 'Imágenes de Camiseta básica' })
    );
    expect(await screen.findByRole('dialog')).toBeTruthy();
    expect(await screen.findByText('Principal')).toBeTruthy();
    expect(listProductImages).toHaveBeenCalledWith('p1', expect.anything());
  });
});
