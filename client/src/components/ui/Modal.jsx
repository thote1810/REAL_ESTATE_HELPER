import React, { useEffect } from 'react';
import { X } from 'lucide-react';

/**
 * Accessible dialog overlay with backdrop blur, header close button, and optional footer.
 */
export default function Modal({ open, onClose, title, children, footer }) {
  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose?.();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-inverse-surface/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={title || 'Modal'}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose?.();
        }
      }}
    >
      <div className="bg-surface-container-lowest w-full max-w-md rounded-xl p-6 shadow-xl border border-surface-variant relative">
        <div className="flex items-start justify-between gap-4 mb-4">
          {title ? (
            <h2 className="font-headline-sm text-headline-sm text-on-surface">
              {title}
            </h2>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-full flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="font-body-md text-body-md text-on-surface-variant">
          {children}
        </div>

        {footer && (
          <div className="mt-6 pt-4 border-t border-surface-variant flex items-center justify-end gap-3">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
