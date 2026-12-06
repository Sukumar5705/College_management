# Known limitations
1. **No backend**: HTTP repositories compile and call the proposed API but have never talked to a server (tested only against a fake `fetch`).
2. **Mock data is in memory** — resets on reload; no localStorage persistence.
3. **No authentication**: Student/Staff/Owner are fixed demo identities (sidebar "Demo views" switch). Student role is always Rahul Sharma; staff is Tejas Patil.
4. **QR check-in**: camera scanning not implemented; manual lookup only (clearly labelled).
5. **Payments are simulated** and labelled; no gateway, no real receipts (PDF).
6. **Uploads**: only a file name is recorded.
7. **PAUSE requests**: approval is recorded but does not change membership validity (business rule undefined).
8. **Attendance**: month view only (no month navigation in Student Attendance); every calendar day is eligible (no holidays); late = after 09:00 for all shifts.
9. **Seat map**: seats are grouped in rows by letter; Hall/zone/floor labels are simplified; student seat request goes through the Requests flow (no direct allocation).
10. **Owner**: date filters are presets (today/7/30 days), not arbitrary ranges; no staff-detail page (list only); plans can be created/edited but existing students keep the plan *name* they were admitted with (renaming a plan would break subscriber counts); branch creation creates a single "Hall 1" room with generic seat codes S1..Sn.
11. **Request more information** action for staff is not implemented (approve/reject only).
12. Student pages other than Fees/Seats/Requests/Tickets were visually unchanged and only re-wired to the shared data; some labels (zone names, "Quiet zone" toggle) are decorative.
13. Accessibility: dialogs have focus handling, labelled controls and reduced-motion support for the modal; a full keyboard/screen-reader/contrast audit was not performed.
14. Tests cover the service layer and API client; there are no component-level (React Testing Library) tests.
15. Folder naming differs from the brief (`data/contracts`, `*.repository.ts`/`mock/domain.ts` instead of `types/`, `*.service.ts`).
