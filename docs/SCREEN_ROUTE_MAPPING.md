# Screen → route mapping
All routes verified to load (see FRONTEND_TEST_REPORT.md). Unknown URLs show a Not Found page.
| Role / layout | Route | Page | Status |
|---|---|---|---|
| Student (tabs) | /home, /attendance, /fees, /requests, /more | Home, Attendance, Fees (+ demo payment & receipt), Requests, More | Implemented |
| Student (stack) | /requests/new, /requests/:id, /membership, /seats, /profile/edit, /facilities, /facilities/new, /facilities/:id | Create/Detail request, Membership, Seat selection (creates a request), Edit profile, Facility tickets | Implemented |
| Staff | /staff/dashboard, /history, /students, /students/new, /students/:id, /fees, /check-in, /requests, /seats | Operations screens | Implemented |
| Staff | /staff/facility, /staff/profile, /staff/settings | Facility queue (assign/status/comments/resolve), profile, notification settings | Implemented |
| Owner | /owner/dashboard | Filterable dashboard (branch + period) | Implemented |
| Owner | /owner/students, /owner/students/:id | Directory + detail | Implemented |
| Owner | /owner/branches, /owner/branches/:id | List, create, edit, activate/deactivate | Implemented |
| Owner | /owner/seats, /owner/staff, /owner/plans, /owner/memberships | Capacity+seat map, staff mgmt, plans CRUD, renewals | Implemented |
| Owner | /owner/fees, /owner/attendance, /owner/facility, /owner/reports, /owner/more | Finance (+CSV), attendance, facility reports, CSV exports, hub + settings | Implemented |
| Dev | /__dev/components | Component showcase | Dev only |
| Any | `*` | Not Found | Implemented |
