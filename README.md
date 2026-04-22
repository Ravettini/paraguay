# Archivo Soberano — Gestión territorial (Paraguay)

Plataforma web institucional para organizar territorio, referentes, padrón de afiliados, visitas/contactos y métricas operativas, con trazabilidad y auditoría.

## Stack

- **Frontend:** Vite, React 18, TypeScript, React Router, Tailwind CSS, TanStack Query/Table, Recharts, React Hook Form, Zod, date-fns, react-leaflet (dependencia disponible para mapas).
- **Backend:** Express, TypeScript, Prisma, PostgreSQL, JWT en cookies httpOnly, Helmet, CORS, rate limiting en login, logging estructurado (pino).
- **Monorepo:** `pnpm` workspaces (`apps/web`, `apps/api`, `packages/shared`).

## Requisitos

- Node.js 20+
- pnpm 9+
- Docker (solo para PostgreSQL, opcional pero recomendado)

## Configuración rápida

1. **PostgreSQL**

   ```bash
   docker compose up -d
   ```

2. **Variables de entorno**

   - Copie la raíz `.env.example` como referencia.
   - Cree `apps/api/.env` (ver valores en `.env.example`).
   - Opcional: `apps/web/.env` con `VITE_API_URL` si no usa el proxy de Vite (por defecto vacío = proxy a `http://localhost:4000`).

3. **Instalación**

   ```bash
   pnpm install
   pnpm --filter @ast/shared build
   pnpm --filter @ast/api prisma:generate
   pnpm --filter @ast/api exec prisma migrate dev --name init
   pnpm db:seed
   ```

4. **Desarrollo (frontend + API)**

   ```bash
   pnpm dev
   ```

   - Frontend: `http://localhost:5173`
   - API: `http://localhost:4000`
   - Salud: `GET http://localhost:4000/api/health`

## Scripts útiles

| Script        | Descripción                |
| ------------- | -------------------------- |
| `pnpm dev`    | API + Web en paralelo      |
| `pnpm build`  | Compila shared, API y web  |
| `pnpm db:migrate` | Migraciones Prisma    |
| `pnpm db:seed`    | Datos demo            |
| `pnpm test`   | Tests básicos (Vitest)     |

## Credenciales demo (seed)

Tras `pnpm db:seed`:

| Rol            | Documento | Contraseña   |
| -------------- | --------- | ------------ |
| Administrador  | `1234567` | `Demo1234!` |
| Coordinador    | `2345678` | `Demo1234!` |
| Referente      | `4000000` | `Demo1234!` |

Existen más usuarios referentes (`4000001` …) con la misma clave.

## Estructura

```
apps/web     # SPA Vite + React
apps/api     # REST Express + Prisma
packages/shared # Tipos y esquemas Zod compartidos
```

## API (resumen)

Rutas bajo `/api` (todas protegidas salvo `/api/auth/login`, `/api/auth/refresh` y `/api/health`):

- `/auth` — login, refresh, logout, me  
- `/territories`, `/zones`, `/circuits`  
- `/affiliates` — padrón, filtros, detalle  
- `/assignments` — asignación masiva / por zona / por circuito  
- `/interactions` — visitas y contactos  
- `/referentes`  
- `/dashboard` — general, territorial, referente  
- `/reports` — exportaciones  
- `/incidents`  
- `/audit-logs`  
- `/imports` — CSV padrón  
- `/users`, `/catalog`  

## Decisiones técnicas

- **Cookies httpOnly** para tokens (mitiga XSS en entorno estándar).
- **Historial:** asignaciones con `validTo`; interacciones como eventos inmutables; estado actual del afiliado actualizado al registrar gestión.
- **UI:** paleta y layout alineados al diseño “Archivo Soberano” (documento `stitch-extracted/stitch/soberan_a_territorial/DESIGN.md` y HTML de referencia en `stitch-extracted`).

## Producción

- Defina `JWT_SECRET` y `JWT_REFRESH_SECRET` largos y aleatorios.
- `CORS_ORIGIN` debe coincidir con el origen del frontend.
- `secure: true` en cookies cuando sirva todo por HTTPS.
