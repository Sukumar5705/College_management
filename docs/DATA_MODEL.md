# Data model
IDs are stable strings, shared by all roles: `stu-1001`, `br-main`, `staff-001`, `due-1`, `pay-1`, `req-1042`, `tk-1042`, `ci-…`, seats `A1` (unique per branch). Money = integer INR rupees. Dates = ISO strings. The demo "today" is fixed at **2026-10-06** (`data/mock/clock.ts`).

## Entities (data/contracts)
StaffStudent (student profile + membership cycle: plan, shift, seatCode, branchId, cycleStart, validTill), BranchRecord, StaffMember, MembershipPlan, MembershipHistoryRecord, DeskSeat (code, branchId, room, status, studentId), DeskDue (invoice: amount, paidAmount, balance, status, kind ADMISSION|RENEWAL), DeskPayment (receiptNo, method, `simulated: true`), CheckInRecord, StaffRequest (+ events timeline), TicketRecord (+ events, messages, assignee), ActivityEntry.
Relationships: everything references `studentId`; student → branchId; seat ↔ student (`seat.studentId` and `student.seatCode` are kept in sync by domain.ts); payment → due; ticket → assignee (staff).

## Status values and transitions
- Membership (derived from `validTill`): EXPIRED if before today; EXPIRING within 7 days; else ACTIVE.
- Invoice: PENDING/OVERDUE → PAID when balance = 0 (partial payments allowed, each recorded once).
- Request: PENDING_REVIEW → APPROVED | REJECTED (reject requires a note) | CANCELLED (by student). Final states are immutable.
- Ticket: OPEN ⇄ IN_PROGRESS → RESOLVED (resolution note required) → IN_PROGRESS (reopen).
- Seat: available ↔ occupied (allocation/release), available ↔ maintenance (not while occupied), reserved (seed only).

## Business rules / calculations (reports.ts)
- Occupancy % = occupied seats ÷ total seats in scope. Capacity/occupied/available/reserved/maintenance are counted from seat records.
- Outstanding = Σ balance of unpaid invoices. Collected (period) = Σ confirmed payment transactions in the period (today / last 7 / last 30 days). Invoiced = Σ invoice amounts.
- Attendance rate = days present (incl. late) ÷ eligible days in the month; eligible = days before today + today if checked in. Late = first check-in after 09:00. No holiday calendar. Expired members are excluded from reports.
- Renewal: fully paying a RENEWAL invoice starts a new cycle (day after current end, or today if expired) of the plan's length; the old cycle goes to membership history.
- Approving a request applies it: SEAT_CHANGE moves the seat (fails if taken), SHIFT_CHANGE sets the shift, VACATE releases the seat, PAUSE is recorded only (**validity rule not defined — see KNOWN_LIMITATIONS**).
- Admission: needs an active plan, unique phone, an available seat in the branch; creates the student, occupies the seat and creates an ADMISSION invoice (validity = plan days from today).
