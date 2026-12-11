# CLAUDE.md — inframerica-ecommerce-admin

@AGENTS.md

Admin panel of **Inframérica**: the back office of the airport-services e-commerce (training courses, credentialing, VIP lounge) for Brasília airport. The team manages the catalog (courses, credentials, sectors), sales (orders, customers, coupons, payment links), cohorts and their people, site content (texts, banners), store settings and admin users. The dashboard summarizes revenue with charts.

The storefront is a separate app: `../inframerica-ecommerce`. Visual and behavioural reference: the prototype `../remix-of-infra-america-skypass` (its `docs/` explain every flow and rule; admin screens live in `src/pages/admin`).

## Stack

- Next.js 16 (App Router, Turbopack) + React 19 + TypeScript (strict, `noUncheckedIndexedAccess`); pnpm
- **Cache Components** (`cacheComponents` + `partialPrefetching`): readers are cached with `'use cache'` + `cacheTag` + `cacheLife`, but only read after `requireAdmin()` inside `<Suspense>`, so no admin data lands in the static shell
- **Mutations:** Server Actions wrapped in `adminMutation(tags, run, storefrontTags?)`: checks the session, runs the service, `updateTag(...)` here and, for public data, notifies the storefront (`POST {STOREFRONT_URL}/api/revalidate`)
- **URL state:** nuqs (filters, searches, tabs, the open record: `?id=`, `?pedido=`, `?editar=`, `?aba=`)
- **Client state:** Zustand only for the toast store. Server data never goes in a store.
- **Forms:** TanStack Form (`useAppForm`/`withForm` from `components/ui/form`, `FormModal` for modal forms) + Zod
- **Charts:** shadcn Charts (`components/ui/chart.tsx`, generated, Recharts) themed with the `--chart-*`/navy tokens
- **Styling:** Tailwind v4 mapped to tokens (`src/styles/tokens.css`); Tailwind's default palette is removed
- **UI:** our own primitives in `components/ui` (native `<dialog>`, `<details>`, `<select>`); shadcn only for charts. Icons: lucide-react
- **Tests:** Vitest + Testing Library, `*.test.ts(x)` next to the code. TDD: write or port the test first.

## Commands

`pnpm dev` (port 3001 via `.claude/launch.json`; served under `/admin`, the `basePath`, so links, redirects and cookie paths stay app-relative) · `pnpm build` · `pnpm typecheck` · `pnpm lint` · `pnpm format` · `pnpm test` / `pnpm test:watch`

Sign-in needs the API running (`../inframerica-ecommerce-api`, port 3333). Demo admin (API seed): `admin@inframerica.com` / `123456`. Sign-in is done by the API: **Microsoft Entra ID** (`/auth/entra/start` and `/auth/entra/callback`, `features/auth/routes`; the attempt lives in an httpOnly cookie, so only the browser that started can finish) and, while `ADMIN_PASSWORD_LOGIN` is on there, e-mail/password. The page offers what `GET /auth/admin/methods` says. Only people added in Usuários get in; profiles are ours, never Entra's.

## Structure

```
src/
  app/                 # routes only: login + (panel)/ group (dashboard, pedidos, clientes, cursos, turmas, ...)
  core/                # wiring: Providers (nuqs, toasts), fonts, metadata
  features/<domain>/   # auth, dashboard, orders, customers, courses, cohorts, coupons, payment-links,
                       # credentials, sectors, admin-users, site-content, settings
    pages/             #   composition (Suspense + requireAdmin + data)
    components/        #   one component per file
    data/              #   'use cache' readers (server-only)
    actions/           #   'use server' actions (tested)
    hooks/ schemas/ utils/
    index.ts           #   client-safe public surface
    server.ts          #   server-only public surface (pages, data)
  components/ui/       # primitives: no domain, no data (form kit in ui/form, shadcn chart.tsx)
  components/layout/   # admin shell (sidebar, nav, top bar)
  services/            # the "API client": <domain>.service.ts over services/mock (in-memory, server-only)
  mocks/               # seed data, temporary (deleted when the API ships)
  domain/              # pure business rules (enrollment deadlines, coupons, order courses, sales report CSV)
  hooks/ utils/ constants/ types/ styles/ test/   # generic, shared
  proxy.ts             # optimistic guard: everything but /login needs the admin cookie
```

Enforced by ESLint (`pnpm lint` fails):

- **File size:** warn above 150 lines, error above 250 (blank lines and comments not counted); functions warn above 80. Mocks, constants, tests and the generated `chart.tsx` exempt. Split: sections → components (`withForm` for form sections), logic → hooks/utils, tables → `.ts`.
- **Imports** (`eslint-plugin-boundaries`): app → core, features, layout, ui, shared · core → features, ui, services, shared · layout → features, ui, shared · features → ui, services, shared, other features only through `index.ts`/`server.ts` · ui → shared · services → mocks, shared · shared → shared. Tests may import anything.

## Data and caching

- Flow: server component → feature `data/` (`'use cache'`) or action → `services/<domain>.service.ts` → `services/mock` (until the API exists; see the prototype's `docs/API_CONTRATO.md`).
- **The Clientes screen reads the API** (`services/customers.service.ts`, no cache) with the admin's API token, kept in the httpOnly `inframerica_admin_api` cookie. Password buttons call the API too (real e-mail; a generated link replaces earlier ones and lasts 1 hour). **Sectors too** (`services/sectors.service.ts`): the list filters and paginates on the API, and `getSectors()` feeds the selects uncached. **Courses too** (`services/courses.service.ts`, #55): every CMS tab is saved in the API and `getCourses()` reads per request, uncached. Mock cohorts and orders point to the API courses by the same seed ids (`cur-1`…). Tests swap the service for the mock db (`test/mockCoursesService.ts`, via `test/setup.ts`). The list publishes/unpublishes with a switch per row (`PATCH /admin/courses/:id/published`) and filters by `?status=published|draft` (#66). The storefront still reads its own mock courses. **Credentials too** (`services/credentials.service.ts`, #69); tests use `test/mockCredentialsService.ts`. **Cohorts too** (`services/cohorts.service.ts`, #62): `getCohorts()` reads per request; mock enrollments point to them by the seed ids (`tur-1`…); a partial change (cancel) is merged into the whole cohort before the PATCH. Seats taken are derived (#63): `getCohorts()` and the cancel flow count the enrollments linked to each cohort (`domain/cohorts.ts` `withOccupancy`); the form no longer takes them and the total can't go under them. Closing when full is derived too (#64): show `cohortStatus(c)`, never `c.status`; only the form edits the stored one. Tests use `test/mockCohortsService.ts`. **Coupons too** (`services/coupons.service.ts`): the API stores the code upper-case and refuses a repeated one (`code-taken`); `getCoupons()` reads per request; targeted coupons point to real API customers. Tests use `test/mockCouponsService.ts`. **CMS and settings too** (`services/content.service.ts`): site content, banners, the store switch and the orders settings; tests use `test/mockContentService.ts`. **Orders and enrollments too** (ADR-0011): `services/orders.service.ts` maps the API's order (seats grouped into `items`, `amount` = net total, `reference` = order number) and confirms/refunds it (`PATCH /admin/orders/:id/status`); `services/enrollments.service.ts` reads students (seats with a person, carrying `orderId`) and moves them between cohorts and stages. `getCustomers()` reads every customer from the API (pages of 100). All read per request. Tests use `test/mockOrdersService.ts` and `test/mockEnrollmentsService.ts`. Payment links are still mock; a paid link no longer creates an order. There is no concessionaire entity: concessionaires are customers (prototype `FUNCIONALIDADES.md` §4.5), so a cohort's people filter by the buying company (`companiesOf`).
- Tags live in `constants/cacheTags.ts`. Orders and enrollments use `cacheLife('minutes')` (they change from the store); catalog and settings use hours/days.
- Never call `cookies()`/`connection()` inside `'use cache'`. Every page renders `requireAdmin()` + data inside `<Suspense>`; the build fails otherwise (blocking route).
- The mock store is per process: edits here don't reach the storefront's mock until both talk to the API. The revalidate webhook is wired for when they do.

## Audit

`/auditoria` (permission `audit.read`, read only: no "Ações" column in the permission matrix) lists what the API logged. Nothing in the panel writes to it: any new admin route behind `@Can` is logged by the API on its own. When adding one, give it a label in `features/audit/utils/auditAction.ts`, or it shows as "verb + screen".

## Hard rules

1. **Every action re-checks the session and the tab's `manage` permission** (`adminMutation(resource, ...)`), every page calls `requireScreen(resource)`; the proxy is only an optimistic redirect. A new tab needs an entry in `constants/access.ts` and in the API's `access/catalog.ts`. On a read-only tab `Button` (accent, destructive, submit) and `IconButton` hide themselves; mark `safeInReadOnly` what changes nothing.
2. **Enrollment rules are shared:** `domain/enrollmentRules.ts` is identical in both apps (15-day link window, 7-day cancellation, 7 days before an in-person cohort, 3-month credit). Change both copies together, with tests. The UI shows the block reason up front; the action enforces it again.
3. **Justification is mandatory** for cancelling an order and for linking/unlinking a credit (action-enforced).
4. **One order model (ADR-0011, A2 closed):** the API keeps orders and seats; an enrollment is a seat with a person and knows its `orderId`, so `studentsOfOrder` matches by order (the name heuristic stays only for old mock rows).
5. **Order amounts (ADR-0011):** the API stores subtotal, discount and total; `Order.amount` is the net total, which the report and the "Valor líquido" KPI sum.
6. **Locale:** UI text pt-BR; code and domain names in English. Money via `formatBRL` (`formatBRLWhole` for KPI tiles); dates `dd/MM/yyyy` in `America/Sao_Paulo` (`utils/format.ts`, `utils/civilDate.ts`). Labels in `constants/labels.ts`.
7. **Open product rules** show `<PendingRuleBadge>` ("Regra em definição") instead of inventing behaviour.
8. **Mocked integrations stay visibly mocked:** invoice/billing flags on orders, BI token, auto-cancel job. The sales report (CSV) has only real orders: the gateway's transaction id stays empty, and until the gateway exists a pending payment is confirmed by hand ("Confirmar pagamento" in the order detail).
   The course preview mirrors the store's page (#70): `CourseAbout`, `CourseTabs`, `PurchaseIncludes`, `CourseCurriculum` and `domain/purchaseLimits.ts` are copies of the storefront's; change both.
9. **Accessibility:** semantic HTML, labels on icon buttons, visible focus, no hover-only interaction, `prefers-reduced-motion`.
10. Components never `fetch`; they use actions or server data.

## Project memory

Decisions and context live in the Obsidian vault: `~/workspace/obsidian/morandim-vault/wiki/projects/inframerica/` (brief, ADRs). Sprints will be added there.
