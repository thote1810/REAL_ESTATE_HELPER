import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

export default function AuthLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const isSignIn = location.pathname === '/sign-in';

  return (
    <div className="w-full min-h-screen flex items-center justify-center bg-surface py-8 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-5xl bg-surface-container-lowest rounded-xl shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Panel - Violet Gradient */}
        <div className="hidden md:flex lg:col-span-5 relative flex-col justify-between p-10 md:p-14 text-on-primary overflow-hidden bg-gradient-to-br from-primary-container via-primary to-purple-900">
          {/* Background decorative SVG */}
          <svg
            className="absolute inset-0 w-full h-full opacity-10 pointer-events-none mix-blend-overlay"
            fill="none"
            viewBox="0 0 500 700"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M-50 150C120 180 200 80 350 140C480 190 490 320 600 340V750H-50V150Z" fill="white" fillOpacity="0.3" />
            <path d="M-80 320C90 280 210 400 360 360C490 320 520 480 620 500V750H-80V320Z" fill="white" fillOpacity="0.2" />
            <circle cx="420" cy="90" opacity="0.35" r="160" stroke="white" strokeDasharray="6 6" strokeWidth="2" />
            <circle cx="80" cy="580" opacity="0.2" r="210" stroke="white" strokeWidth="1.5" />
          </svg>

          {/* Glow orbs */}
          <div className="absolute -top-24 -left-24 w-64 h-64 bg-yellow-400/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-20 -right-20 w-72 h-72 bg-secondary-fixed-dim/20 rounded-full blur-3xl pointer-events-none" />

          {/* Top: Wordmark */}
          <div className="relative z-10">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center font-black text-xl text-on-primary">
                R
              </div>
              <div className="leading-none">
                <span className="block text-xs font-label-caps text-label-caps text-secondary-fixed-dim/80 uppercase tracking-widest">Real</span>
                <span className="block text-lg font-bold tracking-tight text-on-primary">Estate</span>
              </div>
            </div>
            <p className="mt-2 text-xs text-secondary-fixed-dim">Your trusted property marketplace</p>
          </div>

          {/* Center: Headline + features */}
          <div className="relative z-10 mt-10 flex-1 flex flex-col justify-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md mb-4 w-fit">
              <svg className="w-3.5 h-3.5 text-yellow-300" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span className="font-label-caps text-label-caps text-yellow-200 uppercase tracking-wider text-xs">Zero intermediary friction</span>
            </div>

            <h2 className="font-bold tracking-tight text-white leading-tight text-2xl md:text-3xl">
              Connect directly with owners &amp; buyers.
            </h2>
            <p className="mt-3 text-sm text-secondary-fixed-dim">
              Escape inflated brokerage fees. Tour homes, submit verified bids, and execute contracts with complete legal transparency.
            </p>

            {/* Feature list */}
            <div className="mt-8 space-y-4">
              {[
                {
                  title: 'Zero agent commission or hidden fees',
                  desc: 'Save an average of 4.8% on every property transaction.',
                },
                {
                  title: 'Verified deeds & legitimate listings',
                  desc: 'Every title and cadastral record checked via municipal escrow.',
                },
                {
                  title: 'Direct messaging & instant alerts',
                  desc: 'Chat peer-to-peer and lock schedule walkthroughs effortlessly.',
                },
              ].map((f) => (
                <div key={f.title} className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-yellow-300/20 flex items-center justify-center shrink-0 mt-0.5">
                    <svg className="w-4 h-4 text-yellow-300" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l3-3z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{f.title}</p>
                    <p className="text-xs text-secondary-fixed-dim/80">{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom: Testimonial */}
          <div className="relative z-10 mt-8 bg-white/10 backdrop-blur-md rounded-2xl p-5 shadow-sm">
            <div className="flex items-center gap-1 text-yellow-300 mb-2">
              {[...Array(5)].map((_, i) => (
                <svg key={i} className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
              <span className="ml-2 text-xs font-bold text-secondary-fixed-dim uppercase tracking-widest">5.0 Rated</span>
            </div>
            <p className="text-xs text-white/90 italic leading-relaxed">
              Trusted by thousands of buyers and sellers across India.
            </p>
          </div>
        </div>

        {/* Right Panel */}
        <div className="lg:col-span-7 bg-surface-container-lowest flex flex-col p-8 md:p-14 justify-center">
          {/* Tab switch */}
          <div className="flex border-b border-outline-variant mb-8 gap-6">
            <button
              onClick={() => navigate('/sign-in')}
              className={`pb-3 text-sm font-semibold transition-colors ${
                isSignIn
                  ? 'border-b-2 border-primary text-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => navigate('/sign-up')}
              className={`pb-3 text-sm font-semibold transition-colors ${
                !isSignIn
                  ? 'border-b-2 border-primary text-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Sign Up
            </button>
          </div>

          {/* Page content */}
          {children}
        </div>
      </div>
    </div>
  );
}
