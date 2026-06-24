'use client';

import { useEffect } from 'react';
import { X, CheckCircle2, AlertCircle, Info } from 'lucide-react';

interface ToastProps {
  message: string;
  type: 'success' | 'error' | 'info';
  onClose: () => void;
}

export function Toast({ message, type, onClose }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const styles = {
    success: {
      gradient: 'from-forest-500 to-emerald-500',
      icon: CheckCircle2,
      bg: 'bg-forest-50',
      border: 'border-forest-200',
      text: 'text-forest-900',
    },
    error: {
      gradient: 'from-red-500 to-rose-500',
      icon: AlertCircle,
      bg: 'bg-red-50',
      border: 'border-red-200',
      text: 'text-red-900',
    },
    info: {
      gradient: 'from-blue-500 to-indigo-500',
      icon: Info,
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      text: 'text-blue-900',
    },
  };

  const style = styles[type];
  const Icon = style.icon;

  return (
    <div className="fixed top-6 right-6 z-[100] animate-slide-up">
      <div className={`glass ${style.bg} ${style.border} border-2 rounded-2xl shadow-glow-lg p-4 pr-12 min-w-[320px] max-w-md backdrop-blur-xl`}>
        <div className="flex items-start gap-3">
          <div className={`p-2 rounded-xl bg-gradient-to-br ${style.gradient} shadow-lg flex-shrink-0`}>
            <Icon className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1">
            <p className={`font-semibold text-sm ${style.text} leading-relaxed`}>{message}</p>
          </div>
          <button
            onClick={onClose}
            className={`absolute top-3 right-3 p-1.5 rounded-lg hover:bg-white/50 transition-all duration-200 ${style.text}`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        {/* Progress Bar */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20 rounded-b-2xl overflow-hidden">
          <div className={`h-full bg-gradient-to-r ${style.gradient} animate-[slideLeft_4s_linear]`} style={{
            animation: 'slideLeft 4s linear forwards'
          }}></div>
        </div>
      </div>
    </div>
  );
}

<style>{`
  @keyframes slideLeft {
    from {
      width: 100%;
    }
    to {
      width: 0%;
    }
  }
`}</style>

