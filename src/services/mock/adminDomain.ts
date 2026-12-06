import type { BranchRecord, MembershipPlan, StaffMember } from '../../data/contracts/admin';
import { db, conflict, invalid, TODAY } from './db';
import { getBranch, getStaff } from './domain';

export type BranchInput = Pick<BranchRecord, 'name' | 'code' | 'address'> & { seatCount?: number };
export function createBranch(input: BranchInput): BranchRecord {
  if (input.name.trim().length < 3) invalid('Branch name is required.');
  if (!/^[A-Z0-9-]{3,8}$/.test(input.code.trim())) invalid('Branch code must be 3–8 letters/digits (capitals), e.g. PUN-KT.');
  if (db.branches.some((b) => b.code === input.code.trim())) conflict('A branch with this code already exists.');
  const seatCount = input.seatCount ?? 0; if (seatCount < 0 || seatCount > 200) invalid('Seat count must be between 0 and 200.');
  const id = `br-${input.code.trim().toLowerCase()}`;
  const b: BranchRecord = { id, name: input.name.trim(), code: input.code.trim(), address: input.address.trim(), status: 'ACTIVE', openedOn: TODAY };
  db.branches.push(b);
  for (let i = 1; i <= seatCount; i++) db.seats.push({ code: `S${i}`, branchId: id, room: 'Hall 1', status: 'available' });
  return b;
}
export function updateBranch(id: string, patch: Partial<Pick<BranchRecord, 'name' | 'address' | 'status'>>): BranchRecord {
  const b = getBranch(id);
  if (patch.name !== undefined && patch.name.trim().length < 3) invalid('Branch name is required.');
  if (patch.status === 'INACTIVE' && db.students.some((s) => s.branchId === id && s.status !== 'EXPIRED')) conflict('Cannot deactivate a branch that still has active students.');
  Object.assign(b, patch); return b;
}
export type StaffInput = Pick<StaffMember, 'fullName' | 'role' | 'phone' | 'email' | 'branchId'>;
export function createStaff(input: StaffInput): StaffMember {
  if (input.fullName.trim().length < 2) invalid('Full name is required.');
  if (!/^\S+@\S+\.\S+$/.test(input.email)) invalid('Enter a valid email address.');
  getBranch(input.branchId);
  const s: StaffMember = { ...input, fullName: input.fullName.trim(), id: `staff-${String(db.staff.length + 1).padStart(3, '0')}`, status: 'ACTIVE', joinedOn: TODAY, notifyRequests: true, notifyDues: false };
  db.staff.push(s); return s;
}
export function updateStaff(id: string, patch: Partial<Pick<StaffMember, 'fullName' | 'phone' | 'email' | 'branchId' | 'role' | 'status' | 'notifyRequests' | 'notifyDues'>>): StaffMember {
  const s = getStaff(id);
  if (patch.fullName !== undefined && patch.fullName.trim().length < 2) invalid('Full name is required.');
  if (patch.email !== undefined && !/^\S+@\S+\.\S+$/.test(patch.email)) invalid('Enter a valid email address.');
  if (patch.branchId) getBranch(patch.branchId);
  Object.assign(s, patch); return s;
}
export type PlanInput = Pick<MembershipPlan, 'name' | 'price' | 'durationDays' | 'seatType' | 'features'>;
export function savePlan(id: string | null, input: PlanInput & { active?: boolean }): MembershipPlan {
  if (input.name.trim().length < 2) invalid('Plan name is required.');
  if (!(input.price > 0)) invalid('Price must be greater than zero.');
  if (!Number.isInteger(input.durationDays) || input.durationDays < 1) invalid('Duration must be at least 1 day.');
  if (id) { const p = db.plans.find((x) => x.id === id) ?? invalid('Plan not found.'); Object.assign(p, input); return p as MembershipPlan; }
  const p: MembershipPlan = { id: input.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'), active: input.active ?? true, ...input, name: input.name.trim() };
  if (db.plans.some((x) => x.id === p.id)) conflict('A plan with this name already exists.');
  db.plans.push(p); return p;
}
export function saveSettings(patch: Partial<typeof db.settings>) {
  if (patch.supportEmail !== undefined && !/^\S+@\S+\.\S+$/.test(patch.supportEmail)) invalid('Enter a valid support email.');
  if (patch.dueReminderDays !== undefined && !(patch.dueReminderDays >= 0 && patch.dueReminderDays <= 30)) invalid('Reminder days must be between 0 and 30.');
  Object.assign(db.settings, patch); return db.settings;
}
