import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import ListingGridView from '../components/ListingGridView';

const WHY_CHOOSE_ITEMS = [
  {
    icon: 'chat_bubble',
    title: 'Direct Owner Contact',
    description:
      'Message and schedule tours straight with property owners. No markups, fast answers, and zero commission gatekeeping.',
    cta: 'Browse available listings',
    to: '#browse-inventory',
  },
  {
    icon: 'verified_user',
    title: 'Transparent Listings',
    description:
      'Clear pricing, full property specifications, and direct owner communication so you can evaluate homes with confidence.',
    cta: 'List your property free',
    to: '/add-listing',
  },
  {
    icon: 'favorite',
    title: 'Saved Favorites',
    description:
      'Bookmark promising homes while you browse, revisit your shortlist anytime, and keep your top choices organized in one place.',
    cta: 'View saved properties',
    to: '/saved',
  },
];

export default function Home() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function loadStats() {
      try {
        const res = await api.get('/stats/public');
        if (!cancelled) {
          setStats(res.data);
        }
      } catch (err) {
        console.error('Failed to load public stats:', err);
      }
    }
    loadStats();
    return () => {
      cancelled = true;
    };
  }, []);

  const newThisWeekText =
    stats && Number(stats.new_this_week) > 0
      ? `${Number(stats.new_this_week).toLocaleString('en-IN')} NEW PROPERTIES ADDED THIS WEEK`
      : 'NEW PROPERTIES ADDED REGULARLY';

  const totalListingsDisplay =
    stats && stats.total_listings !== undefined && stats.total_listings !== null
      ? Number(stats.total_listings).toLocaleString('en-IN')
      : '—';

  const scrollToInventory = (e) => {
    e.preventDefault();
    const el = document.getElementById('browse-inventory');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="flex flex-col w-full">
      {/* HERO SECTION */}
      <section className="relative w-full bg-gradient-to-br from-[#7F57F1] via-[#663ad7] to-[#4C1D95] text-on-primary overflow-hidden pb-24 pt-28">
        {/* Ambient Glow Orbs */}
        <div className="absolute -top-32 -left-20 w-96 h-96 rounded-full bg-secondary-fixed/20 blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 -right-32 w-[32rem] h-[32rem] rounded-full bg-tertiary-fixed/15 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-80 h-80 rounded-full bg-primary-container/30 blur-2xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-6 md:px-8 relative z-10 flex flex-col items-center text-center mt-6">
          {/* Status Pill */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md text-surface-container-lowest font-label-caps text-label-caps mb-6 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-tertiary-fixed-dim animate-pulse" />
            <span>{newThisWeekText}</span>
          </div>

          {/* Headline */}
          <h1 className="font-display-hero text-display-hero-mobile md:text-display-hero text-surface-container-lowest max-w-4xl tracking-tight leading-tight mb-6">
            Find Your{' '}
            <span className="relative inline-block text-surface-container-lowest">
              <span className="relative z-10">Dream Home</span>
              <span className="absolute bottom-2 left-0 w-full h-3 bg-tertiary-fixed-dim/70 rounded-full -rotate-1 -z-0" />
            </span>{' '}
            Today
          </h1>

          {/* Subtitle */}
          <p className="font-body-lg text-body-lg text-secondary-fixed max-w-2xl font-normal leading-relaxed mb-10">
            Explore homes for sale across India, connect directly with property
            owners, and make your move with zero broker fees.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-4 mb-16">
            <a
              href="#browse-inventory"
              onClick={scrollToInventory}
              className="inline-flex items-center gap-2.5 bg-surface-container-lowest text-primary font-label-md text-label-md px-8 py-4 rounded-full shadow-xl hover:bg-surface-bright hover:shadow-2xl transition-all duration-200 transform hover:-translate-y-0.5"
            >
              <span>Browse Properties</span>
              <span className="material-symbols-outlined text-sm font-bold">
                arrow_forward
              </span>
            </a>
            <Link
              to="/add-listing"
              className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-surface-container-lowest backdrop-blur-md font-label-md text-label-md px-8 py-4 rounded-full transition-all duration-200"
            >
              <span className="material-symbols-outlined text-sm">add_home</span>
              <span>Post Your Ad Free</span>
            </Link>
          </div>

          {/* Floating Stat Counters */}
          <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 flex flex-col items-center justify-center shadow-lg transition-transform hover:-translate-y-1">
              <span className="font-headline-xl text-headline-xl text-tertiary-fixed font-black tracking-tight mb-1">
                {totalListingsDisplay}
              </span>
              <span className="font-label-caps text-label-caps uppercase tracking-wider text-secondary-fixed">
                Active Listings
              </span>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 flex flex-col items-center justify-center shadow-lg transition-transform hover:-translate-y-1">
              <span className="font-headline-xl text-headline-xl text-surface-container-lowest font-black tracking-tight mb-1">
                {stats?.total_users
                  ? Number(stats.total_users).toLocaleString('en-IN')
                  : '10K+'}
              </span>
              <span className="font-label-caps text-label-caps uppercase tracking-wider text-secondary-fixed">
                Community Members
              </span>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 flex flex-col items-center justify-center shadow-lg transition-transform hover:-translate-y-1">
              <span className="font-headline-xl text-headline-xl text-tertiary-fixed font-black tracking-tight mb-1">
                0%
              </span>
              <span className="font-label-caps text-label-caps uppercase tracking-wider text-secondary-fixed">
                Middleman Fees
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US SECTION */}
      <section className="w-full py-20 px-6 md:px-8 bg-surface-container-low">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div>
              <span className="font-label-caps text-label-caps uppercase tracking-widest text-primary font-bold">
                Why Choose Us
              </span>
              <h2 className="font-headline-xl text-headline-xl-mobile md:text-headline-xl text-on-surface mt-2 tracking-tight">
                The Modern Standard for Real Estate
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {WHY_CHOOSE_ITEMS.map((item) => {
              const isHash = item.to.startsWith('#');
              return (
                <div
                  key={item.title}
                  className="bg-surface-container-lowest rounded-2xl p-8 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col group"
                >
                  <div className="w-14 h-14 rounded-2xl bg-secondary-fixed flex items-center justify-center text-primary mb-6 group-hover:scale-105 transition-transform">
                    <span className="material-symbols-outlined text-3xl">
                      {item.icon}
                    </span>
                  </div>
                  <h3 className="font-headline-md text-headline-md text-on-surface mb-3">
                    {item.title}
                  </h3>
                  <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                    {item.description}
                  </p>
                  <div className="mt-auto pt-6">
                    {isHash ? (
                      <a
                        href={item.to}
                        onClick={scrollToInventory}
                        className="inline-flex items-center gap-2 text-primary font-label-md text-label-md hover:underline"
                      >
                        <span>{item.cta}</span>
                        <span className="material-symbols-outlined text-base">
                          arrow_forward
                        </span>
                      </a>
                    ) : (
                      <Link
                        to={item.to}
                        className="inline-flex items-center gap-2 text-primary font-label-md text-label-md hover:underline"
                      >
                        <span>{item.cta}</span>
                        <span className="material-symbols-outlined text-base">
                          arrow_forward
                        </span>
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* LISTINGS DISCOVERY SECTION */}
      <ListingGridView type="sale" showFilters={false} />

      {/* BOTTOM CALL-TO-ACTION BANNER */}
      <section className="max-w-7xl mx-auto w-full">
        <div className="bg-gradient-to-r from-primary to-secondary-container text-on-primary rounded-3xl mx-6 md:mx-8 my-12 p-10 text-center shadow-lg">
          <h2 className="font-headline-xl text-headline-xl-mobile md:text-headline-xl text-on-primary mb-3">
            Ready to Find Your Dream Home?
          </h2>
          <p className="font-body-lg text-body-lg text-secondary-fixed max-w-2xl mx-auto mb-8">
            Join thousands of buyers and sellers on India&apos;s most transparent
            property marketplace.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <a
              href="#browse-inventory"
              onClick={scrollToInventory}
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-surface-container-lowest text-primary hover:bg-surface-bright font-label-md text-label-md shadow-md transition-all"
            >
              <span>Browse Properties</span>
            </a>
            <Link
              to="/add-listing"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full border border-white/40 text-on-primary hover:bg-white/15 font-label-md text-label-md transition-all"
            >
              <span>List Your Property</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
