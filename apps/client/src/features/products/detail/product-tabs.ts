export const productTabs = [
  { id: 'attributes', label: 'Atributos' },
  { id: 'assets', label: 'Imágenes' },
  { id: 'categories', label: 'Categorías' },
  { id: 'variants', label: 'Variantes' },
  { id: 'relationships', label: 'Relaciones' },
  { id: 'destinations', label: 'Destinos' },
  { id: 'versions', label: 'Versiones' },
] as const;

export type ProductTabId = (typeof productTabs)[number]['id'];

export const DEFAULT_PRODUCT_TAB: ProductTabId = 'attributes';

export function isProductTab(value: string | undefined): value is ProductTabId {
  return productTabs.some((tab) => tab.id === value);
}
