import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { IconButton } from '../ui/IconButton';
import './BottomSheet.css';

export interface BottomSheetProps { open: boolean; title: string; onClose: () => void; children: React.ReactNode; }

/** Modal sheet anchored to the bottom of the app shell. Closes on backdrop click or Escape. */
export const BottomSheet: React.FC<BottomSheetProps> = ({ open, title, onClose, children }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="sheet__head"><h2>{title}</h2><IconButton aria-label="Close" size="sm" variant="muted" icon={<X size={16} />} onClick={onClose} /></div>
        {children}
      </div>
    </div>
  );
};
export default BottomSheet;
