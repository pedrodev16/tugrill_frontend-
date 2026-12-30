import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

export default function Modal({ title, onClose, children, className = '' }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return <dialog ref={ref} className={`web-dialog ${className}`} onCancel={onClose}
    onClick={e => { if (e.target === e.currentTarget) onClose(); }} aria-label={title}>
    <button className="dialog-close" onClick={onClose} aria-label="Cerrar"><X size={20} /></button>
    {children}
  </dialog>;
}
