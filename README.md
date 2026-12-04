# College Management — Stage 4

Stage 1 (shared components) + Stage 2 (typed contracts, mock data, repositories) + Stage 3 (student portal) + Stage 4 (staff / desk operations).

## Run (Windows PowerShell / macOS / Linux)
Use a **fresh, empty folder** — do not extract on top of an old project (old node_modules / package-lock.json cause version conflicts).

    npm install
    npm run dev          # http://localhost:5173
    npm run build        # type-check + production build

## Routes
Student: /home /attendance /fees /requests /requests/new /requests/:id /membership /seats /profile/edit /facilities /facilities/new /facilities/:id /more
Staff:   /staff/dashboard /staff/history /staff/students /staff/students/new /staff/students/:id /staff/fees /staff/check-in /staff/requests /staff/seats /staff/settings
Owner:   /owner/dashboard (other owner tabs are placeholders)
Dev only: /__dev/components

Data comes from `src/services` (mock repositories). Swap them for HTTP repositories later without touching pages.

## Stage 4 notes
- Desk actions (admission, fee collection, check-in, request decisions, seat allocation) mutate an in-memory store, so they reset on full page reload. The dashboard and History reflect them while you stay in the app.
- Fee collection records money received at the desk; no payment gateway. Check-in is a typed/simulated scan.
- Approving a seat-change request does not move the student; allocation is done separately in Seats.

## Web (desktop-first) layout
- `layouts/AppShell.tsx` is shared by Student, Staff and Owner. Role-specific sidebar items, brand, header and bottom-nav config live in `layouts/shellConfig.ts` and `components/navigation/navigationConfig.ts`.
- Breakpoints: ≥1024px full sidebar (collapsible, state kept in localStorage) · 768–1023px compact icon sidebar · <768px original mobile UI with bottom navigation.
- Dashboards (Student Home, Staff, Owner) use multi-column grids on desktop; other pages are centred, width-limited content.
- The sidebar's "Demo views" switch is for demonstration only (no authentication yet).
