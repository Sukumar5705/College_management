import React from 'react';
import { LogIn, ArrowLeftRight, Building2, CheckCircle2, CirclePause, Download, IdCard, Wallet, Wrench, UserPlus } from 'lucide-react';
import type { ActivityRecord } from '../../data/contracts/dashboard';
import type { ActivityItemProps } from '../../components/shared/ActivityItem';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { IconButton } from '../../components/ui/IconButton';
import { formatRupees } from '../../utils/currency';

const ICON: Record<ActivityRecord['kind'], React.ReactNode> = {
  admission: <IdCard size={16} />, payment: <CheckCircle2 size={16} color="#15803D" />, swap: <ArrowLeftRight size={16} />, pause: <CirclePause size={16} />, facility: <Wrench size={16} />, checkin: <LogIn size={16} />,
};
const OWNER_ICON: Record<ActivityRecord['kind'], React.ReactNode> = {
  admission: <UserPlus size={14} color="#15803D" />, payment: <Wallet size={14} color="#B45309" />, swap: <ArrowLeftRight size={14} color="#1D4ED8" />, pause: <CirclePause size={14} />, facility: <Building2 size={14} color="#B45309" />, checkin: <LogIn size={14} />,
};
/** Domain ActivityRecord -> presentational ActivityItem props. The only place that decision is made. */
export function toActivityItem(a: ActivityRecord, variant: 'staff' | 'owner' = 'staff'): ActivityItemProps {
  const trailing = a.amount != null ? (
    <span className="row" style={{ gap: 8 }}><StatusBadge variant="neutral" label={formatRupees(a.amount)} className="status-badge--dark" /><IconButton aria-label="Download receipt" size="sm" icon={<Download size={14} />} /></span>
  ) : a.badge ? <StatusBadge variant={a.kind === 'swap' ? 'warning' : 'neutral'} label={a.badge} /> : undefined;
  return { icon: variant === 'staff' ? ICON[a.kind] : OWNER_ICON[a.kind], title: a.title, subtitle: a.subtitle, timestamp: a.timeLabel, trailing };
}
