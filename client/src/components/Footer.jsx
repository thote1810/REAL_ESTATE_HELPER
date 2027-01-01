import React from 'react';
import { Link } from 'react-router-dom';

function DisabledFooterLink({ label }) {
  return (
    <span
      className="inline-flex items-center gap-2 font-body-md text-body-md text-inverse-on-surface/50 cursor-not-allowed"
      title="Coming soon"
    >
      <span>{label}</span>
      <span className="bg-inverse-on-surface/10 text-inverse-on-surface/60 px-2 py-0.5 rounded-full font-label-caps text-label-caps uppercase">
        Soon
      </span>
    </span>
  );
}

export default function Footer() {
  return (
    <footer className="w-full bg-inverse-surface text-inverse-on-surface">
      <div className="py-16 px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-12 border-b border-inverse-on-surface/15">
          {/* Column 1: Brand */}
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center text-headline-sm font-headline-sm tracking-tight">
              <span className="text-inverse-on-surface font-bold">Real</span>
              <span className="text-inverse-primary font-bold">Estate</span>
            </Link>
            <p className="font-body-md text-body-md text-inverse-on-surface/80 leading-relaxed">
              India&apos;s most transparent real estate marketplace. Zero broker fees, direct owner connect.
            </p>
          </div>

          {/* Column 2: Explore */}
          <div>
            <h4 className="font-label-caps text-label-caps uppercase tracking-widest text-inverse-on-surface/60 mb-4">
              Explore
            </h4>
            <ul className="space-y-2.5">
              <li>
                <Link
                  to="/"
                  className="font-body-md text-body-md text-inverse-on-surface/80 hover:text-inverse-on-surface transition-colors"
                >
                  For Sale
                </Link>
              </li>
              <li>
                <Link
                  to="/rent"
                  className="font-body-md text-body-md text-inverse-on-surface/80 hover:text-inverse-on-surface transition-colors"
                >
                  For Rent
                </Link>
              </li>
              <li>
                <Link
                  to="/add-listing"
                  className="font-body-md text-body-md text-inverse-on-surface/80 hover:text-inverse-on-surface transition-colors"
                >
                  Add Listing
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Company */}
          <div>
            <h4 className="font-label-caps text-label-caps uppercase tracking-widest text-inverse-on-surface/60 mb-4">
              Company
            </h4>
            <ul className="space-y-2.5">
              <li>
                <DisabledFooterLink label="About" />
              </li>
              <li>
                <DisabledFooterLink label="Careers" />
              </li>
              <li>
                <DisabledFooterLink label="Blog" />
              </li>
            </ul>
          </div>

          {/* Column 4: Legal */}
          <div>
            <h4 className="font-label-caps text-label-caps uppercase tracking-widest text-inverse-on-surface/60 mb-4">
              Legal
            </h4>
            <ul className="space-y-2.5">
              <li>
                <DisabledFooterLink label="Privacy Policy" />
              </li>
              <li>
                <DisabledFooterLink label="Terms of Service" />
              </li>
              <li>
                <DisabledFooterLink label="Cookie Settings" />
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-body-sm text-body-sm text-inverse-on-surface/70">
            © 2025 RealEstate. Built with ♥ in India.
          </p>
          <p className="font-body-sm text-body-sm text-inverse-on-surface/70 text-center sm:text-right">
            No broker fees • Direct owner connect • 100% transparent
          </p>
        </div>
      </div>
    </footer>
  );
}
