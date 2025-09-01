import React from 'react';

export interface ToastProps {
  message: string;
  type?: 'success' | 'error' | 'info' | 'warning';
  onClose: () => void;
}

const toastColors = {
  success: 'bg-green-500',
  error: 'bg-red-500',
  info: 'bg-blue-500',
  warning: 'bg-yellow-500',
};

const Toast: React.FC<ToastProps> = ({ message, type = 'info', onClose }) => {
  return (
    <div
      className={`fixed bottom-8 right-8 rounded shadow-lg text-white ${toastColors[type]} z-50 animate-fade-in`}
      role="alert"
      onClick={onClose}
      style={{ fontSize: '16px', minWidth: '180px', maxWidth: '320px', lineHeight: '1.5', padding: '8px 16px' }}
    >
      {message}
    </div>
  );
};

export default Toast;
