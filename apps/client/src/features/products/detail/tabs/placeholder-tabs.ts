import {
  History,
  Link2,
  ListChecks,
  Shapes,
  Globe,
  type LucideIcon,
} from 'lucide-react';

import type { ProductTabId } from '../product-tabs';

interface PlaceholderContent {
  icon: LucideIcon;
  title: string;
  text: string;
}

/** Pestañas que aún no tienen módulo propio: solo muestran su estado vacío. */
export const placeholderTabs: Partial<
  Record<ProductTabId, PlaceholderContent>
> = {
  attributes: {
    icon: ListChecks,
    title: 'Atributos',
    text: 'Este producto todavía no tiene atributos. Podrás editarlos aquí cuando estén disponibles.',
  },
  categories: {
    icon: Shapes,
    title: 'Categorías del producto',
    text: 'Este producto no está asignado a ninguna categoría. Asignarlas estará disponible pronto.',
  },
  relationships: {
    icon: Link2,
    title: 'Sin productos relacionados',
    text: 'Este producto todavía no tiene productos relacionados.',
  },
  destinations: {
    icon: Globe,
    title: 'Sin destinos',
    text: 'Este producto todavía no se publica en ningún canal.',
  },
  versions: {
    icon: History,
    title: 'Historial de versiones',
    text: 'Aquí verás los cambios hechos a este producto.',
  },
};
