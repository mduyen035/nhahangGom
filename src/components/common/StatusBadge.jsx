import React from 'react';
import { RESERVATION_STATUS_META } from '../../data/constants';

export function StatusBadge({ status, size = 'sm' }) {
  const meta = RESERVATION_STATUS_META[status] || {
    label: status,
    color: 'bg-stone-100 text-stone-700 border-stone-300',
    dot: 'bg-stone-400',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 border font-medium whitespace-nowrap ${
        size === 'xs' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      } ${meta.color}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} />
      {meta.label}
    </span>
  );
}
