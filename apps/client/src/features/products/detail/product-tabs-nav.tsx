import { NavLink } from 'react-router-dom';

import { cn } from '@/lib/utils';

import { productTabs } from './product-tabs';

/** Pestañas de la ficha como enlaces: cada una tiene su URL. En móvil se desplazan en horizontal. */
export function ProductTabNav({ productId }: { productId: string }) {
  return (
    <nav
      aria-label="Secciones del producto"
      className="overflow-x-auto border-b bg-card"
    >
      <ul className="flex w-max gap-1 px-2 sm:px-3">
        {productTabs.map((tab) => (
          <li key={tab.id}>
            <NavLink
              to={`/products/${productId}/${tab.id}`}
              replace
              className={({ isActive }) =>
                cn(
                  'flex h-11 items-center whitespace-nowrap rounded-t-md px-3 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  isActive && 'bg-accent font-medium text-foreground'
                )
              }
            >
              {tab.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
