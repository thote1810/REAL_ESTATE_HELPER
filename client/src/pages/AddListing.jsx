import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../services/api';
import WizardHeader from '../components/WizardHeader';
import { FormField } from '../components/ui';
import { MapPin, ArrowRight, AlertCircle, CheckCircle2 } from 'lucide-react';

const WIZARD_STEPS = [
  'Location',
  'Details & Pricing',
  'Photos & Amenities',
  'Review & Publish',
];

export default function AddListing() {
  const navigate = useNavigate();
  const location = useLocation();
  const initialState = location.state || {};

  const [address, setAddress] = useState(initialState.address || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleNext = async (e) => {
    e.preventDefault();
    const trimmedAddress = address.trim();
    if (!trimmedAddress) return;

    // If returning from an existing listing without changing address, resume editing it
    if (
      initialState.listingId &&
      trimmedAddress === (initialState.address || '').trim()
    ) {
      navigate(`/edit-listing/${initialState.listingId}`);
      return;
    }

    setSaving(true);
    setError('');
    try {
      const res = await api.post('/listings', {
        address: trimmedAddress,
      });

      navigate(`/edit-listing/${res.data.id}`, {
        state: { address: trimmedAddress },
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Server error creating listing');
    } finally {
      setSaving(false);
    }
  };

  const isNextReady = Boolean(address.trim()) && !saving;

  return (
    <div className="pt-20 pb-28 min-h-screen bg-surface">
      <WizardHeader
        steps={WIZARD_STEPS}
        currentStep={0}
        title="Add New Listing"
        breadcrumbLabel="Step 1 • Location"
      />

      <div className="max-w-2xl mx-auto px-6 py-10">
        <div className="mb-8">
          <span className="inline-block font-label-caps text-label-caps uppercase text-primary bg-primary-fixed rounded-full px-3 py-1">
            Step 1 of 4
          </span>
          <h1 className="font-headline-xl-mobile md:font-headline-xl text-headline-xl-mobile md:text-headline-xl text-on-surface mt-4 mb-2">
            Where is your property located?
          </h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant">
            Enter the physical address of the property before you add pricing, specs, and photos.
          </p>
        </div>

        <div className="bg-surface-container-lowest rounded-2xl border border-surface-variant p-6 shadow-xs">
          {error && (
            <div
              role="alert"
              className="mb-6 bg-error-container text-on-error-container px-4 py-3 rounded-xl font-body-md text-body-md flex items-center gap-2.5"
            >
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form id="add-listing-form" onSubmit={handleNext}>
            <FormField
              label="Property Address"
              required
              htmlFor="property-address"
              hint="Include street, locality, city, state, and PIN code for buyers to find your property easily."
            >
              <div className="relative">
                <MapPin className="w-5 h-5 text-outline absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="property-address"
                  type="text"
                  required
                  placeholder="e.g. 742 Palm Grove, Indiranagar, Bengaluru, Karnataka 560038"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full pl-12 pr-4 py-3.5 bg-surface-container-low border border-surface-variant rounded-xl font-body-md text-body-md text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                />
              </div>
            </FormField>

            {address.trim().length > 0 && (
              <div className="mt-6 bg-surface-container-low border border-surface-container-high rounded-xl p-4 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                <div className="min-w-0 flex-1">
                  <p className="font-label-md text-label-md text-on-surface">
                    Address Ready
                  </p>
                  <p className="font-body-md text-body-md text-on-surface-variant mt-0.5 break-words">
                    {address.trim()}
                  </p>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>

      {/* Sticky Bottom Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-surface-container-lowest/95 backdrop-blur-md border-t border-surface-variant py-4 px-6 md:px-8 flex justify-end">
        <button
          type="submit"
          form="add-listing-form"
          disabled={!isNextReady}
          className="bg-primary hover:bg-primary-container disabled:opacity-40 disabled:cursor-not-allowed text-on-primary rounded-xl px-8 py-3 font-label-md text-label-md flex items-center gap-2 transition-all shadow-sm cursor-pointer"
        >
          {saving ? (
            <span className="w-5 h-5 border-2 border-on-primary border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <span>Next: Details &amp; Pricing</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
