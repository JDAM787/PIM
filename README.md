# PIM

Monorepo con [Nx](https://nx.dev): front, back y tipos compartidos en un solo repositorio y un solo historial de git.

```
pim/
├── apps/
│   ├── client/       React + TypeScript + Vite + Tailwind + shadcn/ui
│   ├── client-e2e/   Pruebas end-to-end del client (Playwright)
│   ├── server/       NestJS + TypeORM + Postgres
│   └── server-e2e/   Pruebas end-to-end del server
├── libs/
│   └── dtos/         Tipos compartidos entre front y back (@pim/dtos)
├── docker-compose.yml  Postgres local
└── package.json      Dependencias y scripts de todo el repo
```

## Arrancar en local

```bash
npm install
cp apps/server/.env.example apps/server/.env
npm run db:up        # Postgres en Docker (puerto 5432)
npm run dev          # client en http://localhost:4200, server en http://localhost:3000/api
```

En desarrollo el client llama a `/api` y Vite lo redirige al server, así que no hace falta configurar CORS ni URLs.

### Supabase (base de datos, auth e imágenes)

1. Copia `apps/server/.env.example` a `apps/server/.env` y `apps/client/.env.example` a `apps/client/.env.local`, y llena las claves de Supabase (Project Settings → API). La `SUPABASE_SERVICE_ROLE_KEY` va solo en el server.
2. Ejecuta una vez `supabase/product-images.sql` en el SQL Editor de Supabase: crea el bucket público `product-images` y los índices del catálogo y la galería.

El alta de productos (`POST /api/accounts/:accountId/products`) cuenta con la restricción única de `products (account_id, sku)` que ya trae el esquema (`products_account_id_sku_key`): dos productos de la misma cuenta no pueden compartir SKU y el server responde `409`. Si montas una base nueva, verifica que exista antes de usar el alta.

Las imágenes no pasan por el server: el client pide un ticket firmado (`POST /api/accounts/:accountId/products/:productId/images/upload-url`), sube el archivo directo a Supabase Storage y luego lo registra en el producto.

## Scripts

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Levanta client y server a la vez |
| `npm run dev:client` / `npm run dev:server` | Levanta solo uno |
| `npm run build` | Compila todo a `dist/` |
| `npm run test` | Corre los tests de todos los proyectos |
| `npm run lint` / `npm run typecheck` | Lint y chequeo de tipos |
| `npm run knip` | Busca archivos, exports y dependencias sin usar |
| `npm run check` | Lint + typecheck + knip (correr antes de cerrar un ticket) |
| `npm run db:up` / `npm run db:down` | Arranca o para el Postgres local |

## Calidad de código

- **TypeScript estricto** en todo el repo (`tsconfig.base.json`): `strict`, `noUnusedLocals`, `noUnusedParameters` y `noUncheckedIndexedAccess`.
- **ESLint** (`eslint.config.mjs`): `complexity` máximo 10, `max-depth` máximo 2 y `eslint-plugin-unused-imports` (`npx nx run-many -t lint --fix` borra los imports sin usar).
- **Knip** (`knip.jsonc`): detecta código muerto que ESLint no ve. Las excepciones justificadas van en `ignoreDependencies` o `ignoreIssues`, con un comentario.

## Tipos compartidos

Todo lo que viaja entre front y back se define una sola vez en `libs/dtos` y se importa igual desde los dos lados:

```ts
import type { HealthResponseDto } from '@pim/dtos';
```

## Componentes de UI

shadcn/ui ya está configurado (`components.json`). Para agregar un componente:

```bash
npx shadcn@latest add dialog
```
