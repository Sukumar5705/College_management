# Backend integration checklist
1. Set `VITE_SERVICE_MODE=http` and `VITE_API_BASE_URL=https://…` (no trailing slash).
2. Implement the endpoints in API_CONTRACT.md (or adjust `src/services/http/httpRepositories.ts`, the single mapping file — pages do not change).
3. Authentication: add a token source to `createApiClient({ getAuthHeader })` in `services/apiClient.ts`; replace `services/session.ts` demo identities with `GET /me`; add route guards (UI convenience only).
4. Errors: the client throws `ApiRequestError { code, message, status, fieldErrors }`; wire `fieldErrors` into forms (forms currently show `message`).
5. Pagination/sorting/filtering: lists are client-side today (DataTable paginates/sorts in the browser); move to the query conventions above.
6. Uploads: implement `/uploads`, then replace the attachment-name inputs.
7. Mutations: send `Idempotency-Key` for payments/admissions; handle 409; re-fetch after success (`useAsync().reload`).
8. Server-only concerns to implement: authorisation per role/branch, audit log, payment gateway, notifications, PAUSE validity rule.
9. Remove demo-only UI (Demo views switch, Reset demo data, "demo" labels) when real auth exists.
10. SPA hosting: `public/_redirects` is included for Netlify; configure an equivalent fallback elsewhere.
