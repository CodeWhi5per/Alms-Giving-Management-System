import { AlertTriangle, X } from 'lucide-react';
import { ReactNode } from 'react';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string | ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
  confirmText?: string;
  cancelText?: string;
  type?: 'danger' | 'warning' | 'info';
}

export function ConfirmModal({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel,
  confirmText = 'Delete',
  cancelText = 'Cancel',
  type = 'danger'
}: ConfirmModalProps) {
  if (!isOpen) return null;

  const typeStyles = {
    danger: {
      gradient: 'from-red-500 to-rose-600',
      bg: 'bg-red-50',
      iconBg: 'bg-gradient-to-br from-red-500 to-rose-600',
      confirmBtn: 'bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700',
    },
    warning: {
      gradient: 'from-amber-500 to-orange-600',
      bg: 'bg-amber-50',
      iconBg: 'bg-gradient-to-br from-amber-500 to-orange-600',
      confirmBtn: 'bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700',
    },
    info: {
      gradient: 'from-blue-500 to-indigo-600',
      bg: 'bg-blue-50',
      iconBg: 'bg-gradient-to-br from-blue-500 to-indigo-600',
      confirmBtn: 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700',
    },
  };

  const styles = typeStyles[type];

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-fade-in">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-ink-900/50 backdrop-blur-md"
        onClick={onCancel}
      ></div>

      {/* Modal */}
      <div className="relative glass bg-white/95 rounded-3xl shadow-glow-lg max-w-md w-full p-8 animate-scale-in border border-white/50">
        {/* Close Button */}
        <button
          onClick={onCancel}
          className="absolute top-4 right-4 p-2 rounded-xl hover:bg-ink-100 text-ink-500 hover:text-ink-700 transition-all duration-200"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Icon */}
        <div className="flex justify-center mb-6">
          <div className={`p-4 rounded-2xl ${styles.iconBg} shadow-glow`}>
            <AlertTriangle className="w-10 h-10 text-white" />
          </div>
        </div>

        {/* Title */}
        <h3 className="text-2xl font-bold text-ink-900 mb-3 text-center">{title}</h3>

        {/* Message */}
        <div className={`${styles.bg} rounded-2xl p-4 mb-6`}>
          <p className="text-ink-700 text-center leading-relaxed">{message}</p>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 px-6 py-3 rounded-xl bg-ink-100 text-ink-700 font-semibold hover:bg-ink-200 transition-all duration-300 hover:scale-105"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            className={`flex-1 px-6 py-3 rounded-xl ${styles.confirmBtn} text-white font-semibold shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-xl`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
