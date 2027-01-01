import React, { useState } from 'react';

const SIZE_CLASSES = {
  sm: 'w-8 h-8 text-body-sm',
  md: 'w-10 h-10 text-label-md',
  lg: 'w-16 h-16 text-headline-md',
};

function getInitials(name) {
  if (!name || typeof name !== 'string') return 'U';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/**
 * Circular user avatar displaying an image or fallback initials.
 */
export default function Avatar({ name = '', src = '', size = 'md', className = '' }) {
  const [failedSrc, setFailedSrc] = useState(null);

  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  if (src && failedSrc !== src) {
    return (
      <img
        src={src}
        alt={name || 'User avatar'}
        onError={() => setFailedSrc(src)}
        className={`${sizeClass} rounded-full object-cover shrink-0 ${className}`.trim()}
      />
    );
  }

  return (
    <div
      aria-label={name || 'User avatar'}
      className={`${sizeClass} rounded-full bg-primary-fixed text-primary font-semibold flex items-center justify-center select-none shrink-0 ${className}`.trim()}
    >
      {getInitials(name)}
    </div>
  );
}
