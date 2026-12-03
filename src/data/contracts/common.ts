export type Id = string;
/** ISO-8601 date (YYYY-MM-DD) or date-time. Raw values only — formatting lives in utils/. */
export type ISODate = string;
export type ISODateTime = string;
/** Amounts are whole rupees. */
export type Rupees = number;
export interface Branch { id: Id; name: string; }
export interface ShiftSlot { id: Id; name: string; start: string; end: string; }
