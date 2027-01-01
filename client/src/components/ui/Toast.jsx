import React, { useEffect } from 'react';
import { X } from 'lucide-react';

const TOAST_STYLES = {
  success: {
    container: 'bg-primary text-on-primary',
    icon: 'check_circle',
  },
  error: {
    container: 'bg-error text-on-error',
    icon: 'error',
  },
  info: {
    container: 'bg-inverse-surface text-inverse-on-surface',
    icon: 'info',
  },
};

/**
 * Floating notification toast that auto-dismisses after 3.5 seconds.
 */
export default function Toast({
  message,
  type = 'info',
  visible = false,
  onDismiss,
}) {
  useEffect(() => {
    if (!visible) return undefined;
    const timer = setTimeout(() => {
      onDismiss?.();
    }, 3500);
    return () => clearTimeout(timer);
  }, [visible, message, type, onDismiss]);

  if (!visible || !message) return null;

  const config = TOAST_STYLES[type] || TOAST_STYLES.info;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-6 right-6 z-50 rounded-xl shadow-xl px-5 py-3.5 flex items-center gap-3 max-w-sm ${config.container}`}
    >
      <span className="material-symbols-outlined text-xl shrink-0">
        {config.icon}
      </span>
      <span className="font-label-md text-label-md flex-1">{message}</span>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="p-1 rounded-full hover:bg-white/15 transition-colors cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
