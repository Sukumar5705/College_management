import type { StatusVariant } from './StatusBadge';

/**
 * Central mapping from domain-specific status strings to a visual variant.
 * Keeps "what a status looks like" out of feature code entirely — feature
 * code only ever says e.g. mapRequestStatus('PENDING_REVIEW').
 */
export function mapRequestStatus(status: string): { variant: StatusVariant; label: string } {
  switch (status) {
    case 'PENDING_REVIEW': return { variant: 'pending', label: 'Pending Review' };
    case 'APPROVED': return { variant: 'success', label: 'Approved' };
    case 'REJECTED': return { variant: 'rejected', label: 'Rejected' };
    case 'CANCELLED': return { variant: 'neutral', label: 'Cancelled' };
    default: return { variant: 'neutral', label: status };
  }
}

export function mapFeeStatus(status: string): { variant: StatusVariant; label: string } {
  switch (status) {
    case 'PAID': return { variant: 'success', label: 'Paid' };
    case 'PENDING': return { variant: 'warning', label: 'Pending' };
    case 'OVERDUE': return { variant: 'rejected', label: 'Overdue' };
    case 'PARTIALLY_PAID': return { variant: 'info', label: 'Partially Paid' };
    default: return { variant: 'neutral', label: status };
  }
}

export function mapMembershipStatus(status: string): { variant: StatusVariant; label: string } {
  switch (status) {
    case 'ACTIVE': return { variant: 'success', label: 'Active' };
    case 'EXPIRING': return { variant: 'warning', label: 'Expiring Soon' };
    case 'EXPIRED': return { variant: 'rejected', label: 'Expired' };
    default: return { variant: 'neutral', label: status };
  }
}

export function mapTicketStatus(status: string): { variant: StatusVariant; label: string } {
  switch (status) {
    case 'OPEN': return { variant: 'warning', label: 'Open' };
    case 'IN_PROGRESS': return { variant: 'info', label: 'In Progress' };
    case 'RESOLVED': return { variant: 'success', label: 'Resolved' };
    default: return { variant: 'neutral', label: status };
  }
}

