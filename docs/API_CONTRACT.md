# API contract — PROPOSED (no backend exists; the frontend's HTTP repositories already call these paths)
Conventions: JSON; `Authorization: Bearer <token>` on every endpoint except login; ISO dates; amounts in INR integers + `currency: "INR"`; ids are strings.
- **Lists**: `?search=&status=&branchId=&dateFrom=&dateTo=&sortBy=&sortDirection=asc|desc&page=1&pageSize=20` → `{ items: T[], page, pageSize, totalItems, totalPages }`.
- **Errors**: `{ "error": { "code": "VALIDATION_ERROR|UNAUTHORIZED|FORBIDDEN|NOT_FOUND|CONFLICT|RATE_LIMITED|SERVER_ERROR", "message": "…", "fieldErrors": { "email": "…" } } }` with 400/422, 401, 403, 404, 409, 429, 5xx. The client adds `NETWORK_ERROR` (no response/timeout). Forms map `fieldErrors` to inputs.
- **Auth**: session/JWT, `POST /auth/login`, `POST /auth/logout`, `GET /me` → `{ user, role: STUDENT|STAFF|OWNER, branchIds }`. Roles/branches enforced **by the backend**; hiding routes/buttons is not security.

| Area | Method + path | Roles | Notes |
|---|---|---|---|
| Profile | GET/PATCH /me/student, GET/PATCH /me/staff, GET /lookups/exam-focus | S / Staff | PATCH validates name, email |
| Students | GET /students, GET /students/{id}, POST /students | Staff, Owner (read) | POST = admission; **Idempotency-Key**; 409 on duplicate phone/seat |
| Attendance | GET /me/attendance, GET /attendance, POST /attendance/check-in `{identifier}` | S / Staff | 409 if already completed today or membership expired; check-in toggles out |
| Fees | GET /me/fees, GET /invoices?status=open, GET /payments, POST /payments `{dueId, method, amount?}`, GET /payments/{id}/receipt | S / Staff | **Idempotency-Key**; amount ≤ balance; payments are mock until a gateway exists |
| Membership | GET /me/membership, GET /membership-plans, POST/PUT /membership-plans | S / Owner | |
| Seating | GET /me/seating, GET /seats/map?branchId&room, PUT/DELETE /seats/{code}/allocation, PATCH /seats/{code} | S read; Staff write | allocation 409 if taken |
| Requests | GET /requests?scope=mine\|branch, GET /requests/{id}, POST /requests, POST /requests/{id}/cancel, POST /requests/{id}/decision `{decision, note}` | S / Staff | decision requires note on reject; applies side effects atomically; audit-logged |
| Tickets | GET /tickets?scope, GET /tickets/{id}, POST /tickets, POST /tickets/{id}/assignment `{staffId}`, PATCH /tickets/{id} `{status, note}`, POST /tickets/{id}/comments | S / Staff | resolution note required |
| Staff & branches | GET/POST /staff, PATCH /staff/{id}, GET/POST /branches, GET/PATCH /branches/{id} | Owner | |
| Dashboards | GET /dashboard/student, /dashboard/operations, /dashboard/owner?branchId&period, GET /activities | per role | |
| Reports | GET /reports/finance, /reports/capacity, /reports/attendance, /reports/facility, /reports/renewals; GET/PATCH /settings | Owner | formulas in DATA_MODEL.md |

DTOs equal the TypeScript types in `src/data/contracts/` (view models: `dashboard.ts`, `owner.ts`; entities: `staff.ts`, `admin.ts`, `fee.ts`, …). **Permission matrix**: Student — own data only, create requests/tickets, demo-pay own invoices. Staff — their branch: students, admissions, payments, check-in, requests, seats, tickets. Owner — all branches read; manage branches, staff, plans, settings; no desk operations.
**Uploads** (not built): profile photo and ticket images via `POST /uploads` (multipart; suggested ≤5 MB, JPEG/PNG/WebP) returning `{ id, url, name, size, contentType }`; the UI shows progress/failure; today's "attachment" is a file name only and is never uploaded.
**Mutation safety**: payment, admission, check-in, request decision, seat allocation, renewal need server-side validation, idempotency/conflict handling and audit logging; the UI must show server-confirmed state (no optimistic updates).
