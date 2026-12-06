import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import './Modal.css';

export interface ModalProps { open: boolean; title: string; onClose: () => void; children: React.ReactNode; footer?: React.ReactNode; }

/** Accessible dialog: role=dialog, labelled, Esc closes, focus moves in and returns to the opener. */
export const Modal: React.FC<ModalProps> = ({ open, title, onClose, children, footer }) => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>('input, select, textarea, button:not(.modal__close)')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab' && ref.current) {
        const f = ref.current.querySelectorAll<HTMLElement>('button, input, select, textarea, [href]'); if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); previous?.focus(); };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="modal__backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" ref={ref}>
        <div className="modal__head"><h2 id="modal-title">{title}</h2><button type="button" className="modal__close" aria-label="Close dialog" onClick={onClose}><X size={18} /></button></div>
        <div className="modal__body">{children}</div>
        {footer && <div className="modal__foot">{footer}</div>}
      </div>
    </div>
  );
};
export default Modal;
