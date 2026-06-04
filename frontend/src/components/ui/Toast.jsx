import React from 'react';
import PropTypes from 'prop-types';
import { X, CheckCircle, AlertCircle, Info, XCircle } from 'lucide-react';

const CONFIG = {
  success: {
    icon: CheckCircle,
    bar: 'bg-emerald-500',
    iconColor: 'text-emerald-600',
    bg: 'bg-emerald-50',
  },
  error: {
    icon: XCircle,
    bar: 'bg-rose-500',
    iconColor: 'text-rose-600',
    bg: 'bg-rose-50',
  },
  warning: {
    icon: AlertCircle,
    bar: 'bg-amber-500',
    iconColor: 'text-amber-600',
    bg: 'bg-amber-50',
  },
  info: {
    icon: Info,
    bar: 'bg-blue-500',
    iconColor: 'text-blue-600',
    bg: 'bg-blue-50',
  },
};

export function ToastViewport({ toasts, onDismiss }) {
  return (
    <div className="fixed top-[72px] right-4 z-[99999] flex flex-col items-end gap-2 pointer-events-none">
      {toasts.map((t) => {
        const cfg = CONFIG[t.type] || CONFIG.info;
        const Icon = cfg.icon;

        return (
          <div
            key={t.id}
            className="pointer-events-auto w-[320px] bg-white border border-[#e8e8e8] rounded-lg shadow-[0_4px_16px_rgba(0,0,0,0.12)] flex items-start overflow-hidden animate-slideUp"
            role="status"
            aria-live="polite"
          >
            {/* Left accent bar */}
            <div className={`w-1 self-stretch shrink-0 ${cfg.bar}`} />

            {/* Icon */}
            <div className={`p-3 shrink-0 ${cfg.bg} flex items-center justify-center`}>
              <Icon className={`h-4 w-4 ${cfg.iconColor}`} />
            </div>

            {/* Content */}
            <div className="flex-1 px-3 py-3 min-w-0">
              {t.title && (
                <div className="text-[13px] font-semibold text-[#002f34] leading-snug">
                  {t.title}
                </div>
              )}
              {t.message && (
                <div className="text-[12px] text-[#6e6e6e] mt-0.5 leading-snug">
                  {t.message}
                </div>
              )}
            </div>

            {/* Dismiss */}
            <button
              type="button"
              onClick={() => onDismiss(t.id)}
              className="p-3 text-[#aaa] hover:text-[#002f34] transition-colors shrink-0 self-start"
              aria-label="Dismiss"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

ToastViewport.propTypes = {
  toasts: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      type: PropTypes.string,
      title: PropTypes.string,
      message: PropTypes.string,
    }),
  ).isRequired,
  onDismiss: PropTypes.func.isRequired,
};
