import React from 'react';

/**
 * Centered empty-state block with a Material Symbol icon, title, description, and optional CTA.
 */
export default function EmptyState({
  icon = 'search_off',
  title,
  description,
  actionLabel,
  onAction,
  className = '',
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center text-center py-12 px-6 ${className}`.trim()}
    >
      <div className="w-16 h-16 rounded-full bg-primary-fixed/30 flex items-center justify-center text-primary mb-4">
        <span className="material-symbols-outlined text-3xl">{icon}</span>
      </div>
      {title && (
        <h3 className="font-headline-sm text-headline-sm text-on-surface mb-2">
          {title}
        </h3>
      )}
      {description && (
        <p className="font-body-md text-body-md text-on-surface-variant max-w-md mb-6">
          {description}
        </p>
      )}
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="px-6 py-2.5 bg-primary text-on-primary hover:bg-primary-container font-label-md text-label-md rounded-full shadow-sm transition-colors cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
