import { useState } from 'react';
import { X } from 'lucide-react';

export default function Modal({ title, children, onClose, maxWidth = 500 }) {
  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth }}>
        <div className="modal__header">
          <h2 className="modal__title">{title}</h2>
          <button className="modal__close btn btn--ghost btn--icon" onClick={onClose} aria-label="Cerrar">
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
