import React from 'react';

/**
 * Consistent form field wrapper displaying label, input children, hint, and error text.
 */
export default function FormField({
  label,
  error,
  hint,
  children,
  required = false,
  htmlFor,
  className = '',
}) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`.trim()}>
      {label && (
        <label
          htmlFor={htmlFor}
          className="font-label-sm text-label-sm text-on-surface-variant flex items-center gap-1"
        >
          <span>{label}</span>
          {required && <span className="text-error" aria-hidden="true">*</span>}
        </label>
      )}

      {children}

      {error ? (
        <p className="font-body-sm text-body-sm text-error" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="font-body-sm text-body-sm text-on-surface-variant">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
