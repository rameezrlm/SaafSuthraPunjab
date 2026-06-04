import React from 'react';
import PropTypes from 'prop-types';

function cx(...xs) {
  return xs.filter(Boolean).join(' ');
}

const variants = {
  primary:   'bg-[#23b26d] hover:bg-[#1a9058] text-white border border-[#23b26d] hover:border-[#1a9058]',
  secondary: 'bg-white border border-[#e8e8e8] text-[#002f34] hover:bg-[#f5f5f5] hover:border-[#d0d0d0]',
  ghost:     'bg-transparent border border-transparent text-[#002f34] hover:bg-[#f5f5f5]',
  danger:    'bg-rose-600 hover:bg-rose-700 text-white border border-rose-600 hover:border-rose-700',
};

export function Button({ as: Comp = 'button', variant, className, children, ...props }) {
  return (
    <Comp
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded px-4 h-10 text-sm font-semibold',
        'transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#23b26d]/30',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        variant ? variants[variant] : variants.primary,
        className,
      )}
      {...props}
    >
      {children}
    </Comp>
  );
}

Button.propTypes = {
  as: PropTypes.elementType,
  variant: PropTypes.oneOf(Object.keys(variants)),
  className: PropTypes.string,
  children: PropTypes.node,
};
