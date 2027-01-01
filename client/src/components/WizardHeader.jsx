import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { Stepper } from './ui';

const DEFAULT_STEPS = [
  'Location',
  'Details & Pricing',
  'Photos & Amenities',
  'Review & Publish',
];

/**
 * Sticky wizard header positioned directly below the fixed navbar,
 * displaying listing breadcrumb/title on the left and the Stepper on the right.
 */
export default function WizardHeader({
  steps = DEFAULT_STEPS,
  currentStep = 0,
  title = 'Add New Listing',
  breadcrumbLabel = 'Listing Wizard',
}) {
  const normalizedSteps = steps.map((step, index) => {
    if (typeof step === 'string') {
      return { label: step, done: index < currentStep };
    }
    return {
      ...step,
      done: Boolean(step.done) || index < currentStep,
    };
  });

  return (
    <section className="sticky top-20 z-30 w-full bg-surface-container-lowest/95 backdrop-blur-md border-b border-surface-variant shadow-xs">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="min-w-0">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 font-label-caps text-label-caps uppercase tracking-wider text-on-surface-variant mb-1"
          >
            <Link
              to="/profile"
              className="hover:text-primary transition-colors"
            >
              My Listings
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-outline shrink-0" />
            <span className="text-primary truncate">{breadcrumbLabel}</span>
          </nav>
          <h2 className="font-headline-sm text-headline-sm md:font-headline-md md:text-headline-md text-on-surface truncate">
            {title}
          </h2>
        </div>

        <div className="w-full lg:w-[540px] shrink-0">
          <Stepper steps={normalizedSteps} currentStep={currentStep} />
        </div>
      </div>
    </section>
  );
}
