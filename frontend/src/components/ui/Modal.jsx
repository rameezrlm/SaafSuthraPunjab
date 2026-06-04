import React, { useEffect } from 'react';
import PropTypes from 'prop-types';
import { X } from 'lucide-react';

function cx(...xs) {
  return xs.filter(Boolean).join(' ');
}

export function Modal({ open, title, children, onClose, footer, size = 'md' }) {
  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onClose?.();
    }
    if (open) {
      document.addEventListener('keydown', onKey);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  const sizeClass =
    size === 'lg' ? 'max-w-4xl' :
    size === 'sm' ? 'max-w-md'  : 'max-w-2xl';

  return (
    <div className="fixed inset-0 z-[70]">
      {/* Backdrop */}
      <button
        type="button"
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
        aria-label="Close modal"
      />

      {/* Panel */}
      <div className="absolute inset-0 flex items-center justify-center p-4">
        <div
          role="dialog"
          aria-modal="true"
          className={cx(
            'relative w-full bg-white border border-[#e8e8e8] rounded-lg shadow-[0_8px_32px_rgba(0,0,0,0.12)]',
            'animate-scaleIn overflow-hidden',
            sizeClass,
          )}
        >
          {/* Header */}
          <div className="px-5 py-4 flex items-center justify-between border-b border-[#e8e8e8]">
            <div className="text-[15px] font-bold text-[#002f34]">{title}</div>
            <button
              type="button"
              onClick={onClose}
              className="h-8 w-8 rounded flex items-center justify-center text-[#6e6e6e] hover:bg-[#f5f5f5] hover:text-[#002f34] transition-colors"
              aria-label="Close modal"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Body */}
          <div className="px-5 py-4">{children}</div>

          {/* Footer */}
          {footer && (
            <div className="px-5 py-4 border-t border-[#e8e8e8] bg-[#fafafa]">
              {footer}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

Modal.propTypes = {
  open: PropTypes.bool.isRequired,
  title: PropTypes.node,
  children: PropTypes.node,
  footer: PropTypes.node,
  onClose: PropTypes.func,
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
};
