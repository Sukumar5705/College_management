# College Management — Stage 2

Stage 1 (shared component library) + Stage 2 (typed contracts, mock data, repositories) + all student, staff and owner screens.

## Run (Windows PowerShell / macOS / Linux)
Use a **fresh, empty folder** — do not extract on top of an old project (old node_modules / package-lock.json cause version conflicts).

    npm install
    npm run dev          # http://localhost:5173
    npm run build        # type-check + production build

## Routes
Student: /home /attendance /fees /requests /requests/new /requests/:id /membership /seats /profile/edit /facilities /facilities/new /facilities/:id /more
Staff:   /staff/dashboard /staff/history /staff/students /staff/settings
Owner:   /owner/dashboard (other owner tabs are placeholders)
Dev only: /__dev/components

Data comes from `src/services` (mock repositories). Swap them for HTTP repositories later without touching pages.
