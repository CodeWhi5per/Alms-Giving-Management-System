import { ReactNode } from 'react';

interface EmptyStateProps {
  icon: ReactNode;
  message: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export function EmptyState({ icon, message, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center animate-fade-in">
      <div className="relative mb-6">
        {/* Decorative circles */}
        <div className="absolute inset-0 bg-gradient-to-br from-saffron-100 to-gold-100 rounded-full blur-2xl opacity-50 animate-pulse"></div>
        <div className="relative text-6xl opacity-50 grayscale hover:grayscale-0 hover:scale-110 transition-all duration-500">
          {icon}
        </div>
      </div>
      <p className="text-ink-600 text-lg font-medium mb-2 max-w-md">{message}</p>
      <p className="text-ink-400 text-sm mb-6">Get started by adding your first entry</p>
      {action && (
        <button
          onClick={action.onClick}
          className="px-6 py-3 bg-gradient-to-r from-saffron-500 to-gold-500 text-white font-semibold rounded-xl shadow-lg shadow-saffron-500/30 hover:shadow-xl hover:shadow-saffron-500/40 hover:scale-105 transition-all duration-300"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
