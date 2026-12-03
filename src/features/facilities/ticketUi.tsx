import React from 'react';
import { Droplets, Fan, Hammer, Plug, Wifi, Wrench } from 'lucide-react';
import type { TicketCategory } from '../../data/contracts/facility-ticket';
export const TICKET_ICON: Record<TicketCategory, React.ReactNode> = {
  cooling: <Fan size={18} />, power: <Plug size={18} />, wifi: <Wifi size={18} />, cleaning: <Droplets size={18} />, furniture: <Hammer size={18} />, other: <Wrench size={18} />,
};
export const CATEGORY_LABEL: Record<TicketCategory, string> = { cooling: 'Cooling / AC', power: 'Power', wifi: 'Wi-Fi', cleaning: 'Cleaning', furniture: 'Furniture', other: 'Other' };
