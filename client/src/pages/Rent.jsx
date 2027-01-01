import React, { useState, useEffect } from 'react';
import api from '../services/api';
import ListingGridView from '../components/ListingGridView';
import { formatPrice } from '../lib/formatters';

export default function Rent() {
  const [totalCount, setTotalCount] = useState(0);
  const [medianRent, setMedianRent] = useState(0);

  useEffect(() => {
    let cancelled = false;
    async function loadStats() {
      try {
        const res = await api.get('/stats/public');
        if (!cancelled && res.data?.median_rent_price) {
          setMedianRent(Number(res.data.median_rent_price) || 0);
        }
      } catch (err) {
        console.error('Failed to fetch public rental stats:', err);
      }
    }
    loadStats();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="flex flex-col w-full pt-20">
      {/* Sub-Header Gradient Bar */}
      <section className="relative w-full bg-gradient-to-r from-primary via-primary-container to-secondary-container text-on-primary-container px-6 lg:px-12 py-8 overflow-hidden shadow-sm">
        <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-surface-container-lowest/10 blur-3xl pointer-events-none" />
        <div className="absolute left-1/3 -bottom-20 w-80 h-80 rounded-full bg-tertiary-fixed/15 blur-2xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2 font-label-caps text-label-caps text-secondary-fixed tracking-wider uppercase">
              <span>RealEstate</span>
              <span className="opacity-60">/</span>
              <span className="text-surface-container-lowest font-bold">For Rent</span>
            </div>

            <div className="flex flex-wrap items-baseline gap-3">
              <h1 className="font-headline-xl text-headline-xl-mobile md:text-headline-xl text-surface-container-lowest font-extrabold tracking-tight">
                Properties For Rent
              </h1>
              <span className="font-label-md text-label-md px-3 py-1 rounded-full bg-surface-container-lowest/20 backdrop-blur-md text-surface-container-lowest">
                {totalCount.toLocaleString('en-IN')} Available{' '}
                {totalCount === 1 ? 'Home' : 'Homes'}
              </span>
            </div>

            <p className="font-body-md text-body-md text-secondary-fixed max-w-2xl">
              Explore apartments, villas, and independent homes for lease with
              transparent pricing and direct owner contact.
            </p>
          </div>

          {medianRent > 0 && (
            <div className="hidden lg:flex items-center gap-6 px-5 py-3 rounded-2xl bg-surface-container-lowest/10 backdrop-blur-md text-surface-container-lowest shrink-0">
              <div>
                <div className="font-headline-sm text-headline-sm font-bold">
                  {formatPrice(medianRent)}
                </div>
                <div className="font-label-caps text-label-caps text-secondary-fixed uppercase">
                  Median Rate/mo
                </div>
              </div>
              <div className="w-px h-8 bg-surface-container-lowest/20" />
              <div>
                <div className="font-headline-sm text-headline-sm font-bold">
                  0%
                </div>
                <div className="font-label-caps text-label-caps text-secondary-fixed uppercase">
                  Brokerage Fee
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Rental Discovery Grid */}
      <ListingGridView type="rent" onTotalChange={setTotalCount} showFilters={false} />
    </div>
  );
}
