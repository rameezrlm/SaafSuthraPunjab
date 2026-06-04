import React from 'react';
import PropTypes from 'prop-types';

function cx(...xs) {
  return xs.filter(Boolean).join(' ');
}

export function Skeleton({ className }) {
  return <div className={cx('skeleton rounded-md', className)} />;
}

Skeleton.propTypes = {
  className: PropTypes.string,
};

