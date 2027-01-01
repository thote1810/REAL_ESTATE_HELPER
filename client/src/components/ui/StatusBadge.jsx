import React from 'react';

const STATUS_STYLES = {
  published: {
    classes: 'bg-primary text-on-primary',
    label: 'Published',
  },
  active: {
    classes: 'bg-primary text-on-primary',
    label: 'Published',
  },
  draft: {
    classes: 'bg-tertiary-fixed text-on-tertiary-fixed',
    label: 'Draft',
  },
  pending: {
    classes: 'bg-secondary-fixed text-on-secondary-fixed',
    label: 'Pending Review',
  },
  declined: {
    classes: 'bg-error-container text-on-error-container',
    label: 'Declined',
  },
  archived: {
    classes: 'bg-surface-container-high text-on-surface-variant',
    label: 'Archived',
  },
  'for-sale': {
    classes: 'bg-primary text-on-primary',
    label: 'For Sale',
  },
  sale: {
    classes: 'bg-primary text-on-primary',
    label: 'For Sale',
  },
  'for-rent': {
    classes: 'bg-secondary-container text-on-secondary-container',
    label: 'For Rent',
  },
  rent: {
    classes: 'bg-secondary-container text-on-secondary-container',
    label: 'For Rent',
  },
};

/**
 * Displays a pill-shaped status or listing-type badge using PropTech Haven tokens.
 */
export default function StatusBadge({ status = 'published', className = '' }) {
  const key = String(status).toLowerCase();
  const config = STATUS_STYLES[key] || {
    classes: 'bg-surface-container-high text-on-surface-variant',
    label: status,
  };

  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-full font-label-caps text-label-caps uppercase ${config.classes} ${className}`.trim()}
    >
      {config.label}
    </span>
  );
}
