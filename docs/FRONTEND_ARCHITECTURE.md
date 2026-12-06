# Frontend architecture
Stack (exact-pinned, lockfile shipped): React 18.3.1, TypeScript 5.6.3, Vite 5.4.11, react-router-dom 6.28, lucide-react 0.460, Vitest 2.1.8.

```
Page (features/*)  →  useAsync / local state  →  repositories (services/index.ts)
                                                   ├─ mock:  services/mock/*.mockRepository.ts → domain.ts / adminDomain.ts / reports.ts → db.ts (ONE shared in-memory DB, seeded from data/mock/seed.ts)
                                                   └─ http:  services/http/httpRepositories.ts → services/apiClient.ts → backend
```
- **Provider selection**: `VITE_SERVICE_MODE=mock|http` (`services/serviceMode.ts`). Mock is default. HTTP mode never falls back to mock; without `VITE_API_BASE_URL` it rejects with `NETWORK_ERROR`.
- **Shared database** (`services/mock/db.ts`): students, staff, branches, seats, invoices ("dues"), payments, check-ins, requests, tickets, activities, plans, membership history, settings. Student, Staff and Owner repositories all read/write it, so a change in one role is visible in the others. It lives in memory and resets on reload (or "Reset demo data" in Owner → More).
- **Domain** (`domain.ts`, `adminDomain.ts`): all mutations + validation (throw `DomainError` with `NOT_FOUND | VALIDATION_ERROR | CONFLICT`). **Reports** (`reports.ts`): all view models and every business calculation (one implementation each).
- **Contracts**: `src/data/contracts/*` (domain + view models). Repository interfaces: `src/services/repositories/*`.
- **Shell**: `layouts/AppShell.tsx` shared by Student/Staff/Owner; role menus in `components/navigation/navigationConfig.ts`, brand/header in `layouts/shellConfig.ts`. ≥1024px full sidebar (collapsible), 768–1023 icon sidebar, <768 bottom navigation.
- **Design system**: `styles/tokens.css`; `components/ui` (Button, Card, Modal, ConfirmDialog, …), `components/shared` (DataTable, SeatMatrix, FilterBar, …).
- **Demo session**: `services/session.ts` (fixed student/staff/owner identities; no authentication).
- **Filters**: Owner branch/period filters are URL query params (`hooks/useOwnerFilters.ts`).
