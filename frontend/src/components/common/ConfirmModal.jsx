import React from 'react';
import { FiX } from 'react-icons/fi';

const ConfirmModal = ({
  isOpen,
  onConfirm,
  onCancel,
  onClose,
  title,
  message,
  confirmText,
  confirmLabel,
  confirmClass,
  variant = 'danger'
}) => {
  if (!isOpen) return null;

  const handleClose = onClose || onCancel;
  const label = confirmLabel || confirmText || 'Confirm';
  const btnClass = confirmClass || (variant === 'danger' ? 'btn-danger' : 'btn-primary');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
          <button onClick={handleClose} className="text-gray-400 hover:text-gray-600">
            <FiX size={20} />
          </button>
        </div>
        <p className="text-gray-600 mb-6">{message}</p>
        <div className="flex gap-3 justify-end">
          <button onClick={handleClose} className="btn-secondary">Cancel</button>
          <button onClick={onConfirm} className={btnClass}>{label}</button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
