import React from 'react';

/**
 * Animated loading placeholder matching the property listing card layout.
 */
export default function SkeletonCard({ className = '' }) {
  return (
    <div
      className={`bg-surface-container-lowest rounded-2xl border border-surface-variant overflow-hidden animate-pulse ${className}`.trim()}
      aria-hidden="true"
    >
      <div className="w-full h-52 bg-surface-container-high" />
      <div className="p-5 flex flex-col gap-3">
        <div className="h-6 w-1/3 bg-surface-container-high rounded" />
        <div className="h-4 w-3/4 bg-surface-container-high rounded" />
        <div className="h-3.5 w-1/2 bg-surface-container-high rounded" />
      </div>
    </div>
  );
}
