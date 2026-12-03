import type { ReactNode } from 'react';
import { Armchair, Clock, DoorOpen, Pause } from 'lucide-react';
import type { RequestType } from '../../data/contracts/request';

export const REQUEST_ICON: Record<RequestType, ReactNode> = {
  SEAT_CHANGE: <Armchair size={18} />, PAUSE: <Pause size={18} />, VACATE: <DoorOpen size={18} />, SHIFT_CHANGE: <Clock size={18} />,
};
