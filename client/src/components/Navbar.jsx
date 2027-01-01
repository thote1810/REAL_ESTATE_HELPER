import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Plus, LogOut, Building2, Menu, X, Heart, Settings, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Avatar } from './ui';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    setMobileMenuOpen(false);
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  const navLinkClass = (path) =>
    isActive(path)
      ? 'px-4 py-2 bg-primary-fixed text-on-primary-fixed font-semibold rounded-full font-label-md text-label-md transition-colors'
      : 'px-4 py-2 text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors rounded-full font-label-md text-label-md';

  const displayName = user?.full_name || user?.name || 'Account';

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-20 bg-surface-container-lowest/90 backdrop-blur-md border-b border-surface-variant">
      <div className="w-full h-20 px-4 sm:px-8 flex items-center justify-between">
        {/* Left: Wordmark & Desktop Navigation */}
        <div className="flex items-center gap-8 lg:gap-10">
          <Link to="/" className="flex items-center text-headline-sm font-headline-sm tracking-tight">
            <span className="text-on-surface font-bold">Real</span>
            <span className="text-primary font-bold">Estate</span>
          </Link>

          <nav className="hidden md:flex items-center gap-2">
            <Link to="/" className={navLinkClass('/')}>
              For Sale
            </Link>
            <Link to="/rent" className={navLinkClass('/rent')}>
              For Rent
            </Link>
            <div
              className="flex items-center gap-1.5 px-4 py-2 text-outline cursor-not-allowed font-label-md text-label-md"
              title="Coming soon"
            >
              <span>Agent Finder</span>
              <span className="bg-tertiary-fixed text-on-tertiary-fixed px-2 py-0.5 rounded-full font-label-caps text-label-caps uppercase">
                Soon
              </span>
            </div>
            {user && (
              <Link to="/profile" className={navLinkClass('/profile')}>
                My Listings
              </Link>
            )}
            {user?.role === 'admin' && (
              <Link to="/admin" className={navLinkClass('/admin')}>
                Admin Panel
              </Link>
            )}
          </nav>
        </div>

        {/* Right Side Actions */}
        <div className="flex items-center gap-3 sm:gap-4">
          <Link
            to="/add-listing"
            className="hidden sm:inline-flex items-center justify-center gap-1.5 bg-primary-container text-on-primary-container hover:bg-primary font-label-md text-label-md rounded-full px-5 py-2.5 shadow-sm transition-all"
          >
            <span>+ Post Your Ad</span>
          </Link>

          {user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((prev) => !prev)}
                className="flex items-center focus:outline-none focus:ring-2 focus:ring-primary rounded-full cursor-pointer"
                aria-label="User menu"
                aria-expanded={dropdownOpen}
              >
                <Avatar name={displayName} src={user.profile_image} size="sm" />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 top-full mt-2 w-56 bg-surface-container-lowest rounded-DEFAULT border border-surface-variant shadow-lg py-2 z-50">
                  <div className="px-4 py-2 border-b border-surface-variant">
                    <p className="font-label-md text-label-md text-on-surface truncate">
                      {displayName}
                    </p>
                    <p className="font-body-sm text-body-sm text-on-surface-variant truncate">
                      {user.email}
                    </p>
                  </div>

                  <Link
                    to="/profile"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 font-label-md text-label-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors"
                  >
                    <Building2 className="w-4 h-4 text-primary" />
                    <span>My Listings</span>
                  </Link>

                  <Link
                    to="/add-listing"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 font-label-md text-label-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors"
                  >
                    <Plus className="w-4 h-4 text-primary" />
                    <span>Add Listing</span>
                  </Link>

                  <Link
                    to="/saved"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 font-label-md text-label-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors"
                  >
                    <Heart className="w-4 h-4 text-primary" />
                    <span>Saved Properties</span>
                  </Link>

                  {user?.role === 'admin' && (
                    <Link
                      to="/admin"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 font-label-md text-label-md text-primary font-semibold hover:bg-primary-fixed/40 transition-colors"
                    >
                      <ShieldCheck className="w-4 h-4 text-primary" />
                      <span>Admin Panel</span>
                    </Link>
                  )}

                  <div className="flex items-center justify-between px-4 py-2.5 font-label-md text-label-md text-outline cursor-not-allowed">
                    <span className="flex items-center gap-2.5">
                      <Settings className="w-4 h-4 text-outline" />
                      <span>Account Settings</span>
                    </span>
                    <span className="bg-tertiary-fixed text-on-tertiary-fixed px-2 py-0.5 rounded-full font-label-caps text-label-caps uppercase">
                      Soon
                    </span>
                  </div>

                  <div className="my-1 border-t border-surface-variant" />

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 font-label-md text-label-md text-error hover:bg-error-container hover:text-on-error-container transition-colors text-left cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Log out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                to="/sign-in"
                className="px-4 py-2 text-on-surface-variant hover:text-on-surface hover:bg-surface-container rounded-full font-label-md text-label-md transition-colors"
              >
                Login
              </Link>
              <Link
                to="/sign-up"
                className="px-4 py-2 border border-outline-variant text-on-surface hover:bg-surface-container-low rounded-full font-label-md text-label-md transition-colors"
              >
                Sign Up
              </Link>
            </div>
          )}

          {/* Mobile menu trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-full text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute top-20 left-0 right-0 bg-surface-container-lowest border-b border-surface-variant py-4 px-6 shadow-lg flex flex-col gap-2 z-40">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className={navLinkClass('/')}
          >
            For Sale
          </Link>
          <Link
            to="/rent"
            onClick={() => setMobileMenuOpen(false)}
            className={navLinkClass('/rent')}
          >
            For Rent
          </Link>
          <div className="flex items-center gap-2 px-4 py-2 text-outline cursor-not-allowed font-label-md text-label-md">
            <span>Agent Finder</span>
            <span className="bg-tertiary-fixed text-on-tertiary-fixed px-2 py-0.5 rounded-full font-label-caps text-label-caps uppercase">
              Soon
            </span>
          </div>
          {user && (
            <>
              <Link
                to="/profile"
                onClick={() => setMobileMenuOpen(false)}
                className={navLinkClass('/profile')}
              >
                My Listings
              </Link>
              <Link
                to="/saved"
                onClick={() => setMobileMenuOpen(false)}
                className={navLinkClass('/saved')}
              >
                Saved Properties
              </Link>
              {user?.role === 'admin' && (
                <Link
                  to="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className={navLinkClass('/admin')}
                >
                  Admin Panel
                </Link>
              )}
            </>
          )}
          <Link
            to="/add-listing"
            onClick={() => setMobileMenuOpen(false)}
            className="mt-1 inline-flex items-center justify-center bg-primary-container text-on-primary-container hover:bg-primary font-label-md text-label-md rounded-full px-5 py-2.5 shadow-sm transition-all"
          >
            + Post Your Ad
          </Link>
          {!user && (
            <div className="flex items-center gap-2 pt-2 border-t border-surface-variant mt-1">
              <Link
                to="/sign-in"
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 text-center px-4 py-2 rounded-full bg-surface-container-low text-on-surface font-label-md text-label-md"
              >
                Login
              </Link>
              <Link
                to="/sign-up"
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 text-center px-4 py-2 rounded-full border border-outline-variant text-on-surface font-label-md text-label-md"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
