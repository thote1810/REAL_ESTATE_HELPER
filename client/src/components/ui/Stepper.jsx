import React from 'react';
import { Check } from 'lucide-react';

/**
 * Horizontal multi-step progress indicator with labels and connecting lines.
 */
export default function Stepper({ steps = [], currentStep = 0, className = '' }) {
  if (!steps.length) return null;

  return (
    <nav aria-label="Progress" className={`w-full ${className}`.trim()}>
      <ol className="flex items-start justify-between w-full">
        {steps.map((step, index) => {
          const isDone = Boolean(step.done) || index < currentStep;
          const isCurrent = index === currentStep && !isDone;
          const isLast = index === steps.length - 1;

          return (
            <li
              key={step.label || index}
              className={`flex flex-col items-center relative ${isLast ? '' : 'flex-1'}`}
            >
              <div className="flex items-center w-full">
                <div className="flex items-center justify-center relative z-10 mx-auto">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center font-label-md text-label-md transition-all ${
                      isDone
                        ? 'bg-primary text-on-primary shadow-sm'
                        : isCurrent
                          ? 'bg-surface-container-lowest text-primary ring-2 ring-primary'
                          : 'bg-surface-container text-on-surface-variant'
                    }`}
                  >
                    {isDone ? (
                      <Check className="w-4 h-4 stroke-[2.5]" />
                    ) : (
                      <span>{index + 1}</span>
                    )}
                  </div>
                </div>

                {!isLast && (
                  <div
                    aria-hidden="true"
                    className={`h-0.5 flex-1 -mx-2 transition-colors ${
                      isDone ? 'bg-primary' : 'bg-surface-container-high'
                    }`}
                  />
                )}
              </div>

              <span
                className={`mt-2 text-center font-label-sm text-label-sm px-1 ${
                  isDone || isCurrent
                    ? 'text-on-surface'
                    : 'text-on-surface-variant'
                }`}
              >
                {step.label}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
