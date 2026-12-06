import type { AdminRepository } from '../repositories/admin.repository';
import { call } from './latency';
import { db, resetDb } from './db';
import { createBranch, createStaff, saveSettings, savePlan, updateBranch, updateStaff } from './adminDomain';
import { seatMap, attendanceReport, branchSummary, capacityReport, facilityReport, financeReport, ownerStudentDetail, ownerStudents, renewalsReport } from './reports';

export const adminMockRepository: AdminRepository = {
  listBranches: () => call(() => db.branches.map((b) => branchSummary(b.id))),
  getBranch: (id) => call(() => branchSummary(id)),
  createBranch: (i) => call(() => createBranch(i), 400),
  updateBranch: (id, p) => call(() => updateBranch(id, p), 300),
  listStudents: (f) => call(() => ownerStudents(f)),
  getStudent: (id) => call(() => ownerStudentDetail(id)),
  listStaff: () => call(() => db.staff.map((s) => ({ ...s, branchName: db.branches.find((b) => b.id === s.branchId)!.name }))),
  createStaff: (i) => call(() => createStaff(i), 400),
  updateStaff: (id, p) => call(() => updateStaff(id, p), 300),
  listPlans: () => call(() => db.plans.map((p) => ({ ...p, subscribers: db.students.filter((s) => s.plan === p.name && s.status !== 'EXPIRED').length }))),
  savePlan: (id, i) => call(() => savePlan(id, i), 300),
  renewals: (b) => call(() => renewalsReport(b)),
  finance: (f) => call(() => financeReport(f)),
  seatMap: (b, r) => call(() => seatMap(b, r)),
  capacity: (b) => call(() => capacityReport(b)),
  attendance: (f) => call(() => attendanceReport(f)),
  facility: (b) => call(() => facilityReport(b)),
  getSettings: () => call(() => ({ ...db.settings })),
  saveSettings: (p) => call(() => ({ ...saveSettings(p) }), 300),
  resetDemoData: () => call(() => { resetDb(); }, 200),
};
