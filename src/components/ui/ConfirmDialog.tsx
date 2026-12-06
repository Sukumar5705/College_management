import React from 'react';
import { Button } from './Button';
import { Modal } from './Modal';

export interface ConfirmDialogProps { open: boolean; title: string; message: React.ReactNode; confirmLabel?: string; busy?: boolean; onConfirm: () => void; onCancel: () => void; }
export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({ open, title, message, confirmLabel = 'Confirm', busy, onConfirm, onCancel }) => (
  <Modal open={open} title={title} onClose={onCancel} footer={<><Button variant="secondary" onClick={onCancel} disabled={busy}>Cancel</Button><Button onClick={onConfirm} disabled={busy}>{busy ? 'Working…' : confirmLabel}</Button></>}>
    <div>{message}</div>
  </Modal>
);
export default ConfirmDialog;
