import React, { useEffect } from 'react';
import PropTypes from 'prop-types';
import { XMarkIcon } from '@heroicons/react/24/outline';

export function Drawer({ open, title, children, onClose, side = 'left' }) {
  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onClose?.();
    }
    if (open) document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const sideClasses =
    side === 'right'
      ? 'right-0 translate-x-0'
      : 'left-0 translate-x-0';

  return (
    <div className="fixed inset-0 z-[65]">
      <button
        type="button"
        className="absolute inset-0 bg-black/35 -[1px]"
        onClick={onClose}
        aria-label="Close drawer backdrop"
      />
      <aside
        className={[
          'absolute top-0 bottom-0 w-[min(420px,calc(100vw-3rem))]',
          'bg-white border border-[#e8e8e8] shadow-[0_4px_12px_rgba(0,0,0,0.10)] ',
          'animate-slideUp',
          sideClasses,
        ].join(' ')}
        role="dialog"
        aria-modal="true"
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-[#e8e8e8]">
          <div className="font-semibold">{title}</div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-2 hover:bg-black/5:bg-white/5 transition"
            aria-label="Close drawer"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>
        <div className="p-4 overflow-auto h-[calc(100%-4rem)]">{children}</div>
      </aside>
    </div>
  );
}

Drawer.propTypes = {
  open: PropTypes.bool.isRequired,
  title: PropTypes.node,
  children: PropTypes.node,
  onClose: PropTypes.func,
  side: PropTypes.oneOf(['left', 'right']),
};

