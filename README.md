# College Management — Frontend (Student, Staff, Owner)

Stage 1 (shared components) + Stage 2 (typed contracts, mock data, repositories) + Stage 3 (student portal) + Stage 4 (staff / desk operations).

## Run (Windows PowerShell / macOS / Linux)
Use a **fresh, empty folder** — do not extract on top of an old project (old node_modules / package-lock.json cause version conflicts).

    npm install
    npm run dev          # http://localhost:5173
    npm run build        # type-check + production build

## Routes
Student: /home /attendance /fees /requests /requests/new /requests/:id /membership /seats /profile/edit /facilities /facilities/new /facilities/:id /more
Staff:   /staff/dashboard /staff/history /staff/students /staff/students/new /staff/students/:id /staff/fees /staff/check-in /staff/requests /staff/seats /staff/facility /staff/profile /staff/settings
Owner:   /owner/dashboard /owner/students(/:id) /owner/branches(/:id) /owner/seats /owner/staff /owner/plans /owner/memberships /owner/fees /owner/attendance /owner/facility /owner/reports /owner/more
Dev only: /__dev/components

Data comes from `src/services`. Default is mock; set `VITE_SERVICE_MODE=http` and `VITE_API_BASE_URL` (see `.env.example`) for the HTTP provider.

## Notes
- Mock data is shared by all roles but lives in memory (resets on reload). Payments are simulated; QR check-in is manual lookup only. See `docs/KNOWN_LIMITATIONS.md`.

## Web (desktop-first) layout
- `layouts/AppShell.tsx` is shared by Student, Staff and Owner. Role-specific sidebar items, brand, header and bottom-nav config live in `layouts/shellConfig.ts` and `components/navigation/navigationConfig.ts`.
- Breakpoints: ≥1024px full sidebar (collapsible, state kept in localStorage) · 768–1023px compact icon sidebar · <768px original mobile UI with bottom navigation.
- Dashboards (Student Home, Staff, Owner) use multi-column grids on desktop; other pages are centred, width-limited content.
- The sidebar's "Demo views" switch is for demonstration only (no authentication yet).


## Scripts
`npm run dev` · `npm test` (Vitest) · `npm run typecheck` · `npm run build` · `npm run verify` (typecheck + tests + build)

## Data, roles and demo
All three roles share one in-memory mock database (`src/services/mock/db.ts`). Use the sidebar "Demo views" to switch role. Data resets on reload. See `docs/` and `IMPLEMENTATION_PROGRESS.md`.
