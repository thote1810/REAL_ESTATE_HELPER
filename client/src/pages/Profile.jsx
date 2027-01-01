import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { formatPrice, formatArea } from '../lib/formatters';
import { Avatar, StatusBadge, Modal, Toast, EmptyState } from '../components/ui';

export default function Profile() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [listings, setListings] = useState([]);
  const [stats, setStats] = useState({
    published: 0,
    pending: 0,
    declined: 0,
    drafts: 0,
    archived: 0,
    inquiries_received: 0,
    total_views: 0,
  });
  const [loading, setLoading] = useState(true);

  // Filter & Search state
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'published' | 'pending' | 'declined' | 'draft' | 'archived'
  const [searchQuery, setSearchQuery] = useState('');

  // Delete modal state
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Archive action state
  const [archivingId, setArchivingId] = useState(null);

  // Toast state
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('info');
  const [toastVisible, setToastVisible] = useState(false);

  const showToast = (message, type = 'info') => {
    setToastMessage(message);
    setToastType(type);
    setToastVisible(true);
  };

  // Load user listings and stats
  const loadData = async () => {
    try {
      const [listingsRes, statsRes] = await Promise.all([
        api.get('/listings/user/my-listings'),
        api.get('/stats/user').catch(() => ({ data: null })),
      ]);

      setListings(listingsRes.data || []);
      if (statsRes && statsRes.data) {
        setStats(statsRes.data);
      }
    } catch (err) {
      console.error('Failed to load user profile data:', err);
      showToast('Failed to load listings', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Handle Archive / Restore toggle
  const handleToggleArchive = async (listingId) => {
    setArchivingId(listingId);
    try {
      const res = await api.put(`/listings/${listingId}/archive`);
      const { status, active, message } = res.data;

      setListings((prev) =>
        prev.map((item) =>
          item.id === listingId
            ? { ...item, status, active: Boolean(active) }
            : item
        )
      );

      // Refresh stats
      const statsRes = await api.get('/stats/user').catch(() => null);
      if (statsRes?.data) setStats(statsRes.data);

      showToast(message || 'Listing updated', 'success');
    } catch (err) {
      console.error('Failed to toggle archive:', err);
      showToast('Failed to change listing status', 'error');
    } finally {
      setArchivingId(null);
    }
  };

  // Handle Delete Confirmation
  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);

    try {
      await api.delete(`/listings/${deleteTarget.id}`);
      setListings((prev) => prev.filter((item) => item.id !== deleteTarget.id));

      // Refresh stats
      const statsRes = await api.get('/stats/user').catch(() => null);
      if (statsRes?.data) setStats(statsRes.data);

      showToast(`'${deleteTarget.title || deleteTarget.address}' deleted successfully`, 'success');
      setDeleteTarget(null);
    } catch (err) {
      console.error('Failed to delete listing:', err);
      showToast('Failed to delete listing', 'error');
    } finally {
      setDeleting(false);
    }
  };

  // Computed counts for tabs
  const tabCounts = useMemo(() => {
    let published = 0;
    let pending = 0;
    let declined = 0;
    let draft = 0;
    let archived = 0;

    listings.forEach((item) => {
      if (item.status === 'archived') {
        archived += 1;
      } else if (item.status === 'pending') {
        pending += 1;
      } else if (item.status === 'declined') {
        declined += 1;
      } else if (item.active && item.status === 'active') {
        published += 1;
      } else {
        draft += 1;
      }
    });

    return {
      all: listings.length,
      published,
      pending,
      declined,
      draft,
      archived,
    };
  }, [listings]);

  // Filtered listings
  const filteredListings = useMemo(() => {
    return listings.filter((item) => {
      // Tab filter
      if (activeTab === 'published') {
        if (!item.active || item.status !== 'active') return false;
      } else if (activeTab === 'pending') {
        if (item.status !== 'pending') return false;
      } else if (activeTab === 'declined') {
        if (item.status !== 'declined') return false;
      } else if (activeTab === 'draft') {
        if (item.active || item.status === 'archived' || item.status === 'pending' || item.status === 'declined') return false;
      } else if (activeTab === 'archived') {
        if (item.status !== 'archived') return false;
      }

      // Search query filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const title = (item.title || '').toLowerCase();
        const address = (item.address || '').toLowerCase();
        const pType = (item.property_type || '').toLowerCase();
        return title.includes(q) || address.includes(q) || pType.includes(q);
      }

      return true;
    });
  }, [listings, activeTab, searchQuery]);

  const memberSinceYear = user?.created_at
    ? new Date(user.created_at).getFullYear()
    : '2024';

  const formattedViews =
    stats.total_views >= 1000
      ? `${(stats.total_views / 1000).toFixed(1)}k`
      : stats.total_views;

  return (
    <div className="w-full min-h-screen bg-surface">
      <Toast
        message={toastMessage}
        type={toastType}
        visible={toastVisible}
        onDismiss={() => setToastVisible(false)}
      />

      <div className="w-full max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-8">
        {/* Top Meta Breadcrumb / Section Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-outline">
              <span className="font-label-caps text-label-caps uppercase tracking-wider">
                Dashboard
              </span>
              <span className="text-xs">/</span>
              <span className="font-label-caps text-label-caps uppercase tracking-wider text-primary font-bold">
                Listings Portfolio
              </span>
            </div>
            <h1 className="font-headline-xl text-headline-xl text-on-surface tracking-tight">
              Property Asset Hub
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/add-listing"
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-primary text-on-primary hover:bg-secondary font-label-md text-label-md rounded-full shadow-md transition-all cursor-pointer active:scale-95"
            >
              <span className="material-symbols-outlined text-lg">add</span>
              <span>+ Create New Ad</span>
            </Link>
          </div>
        </div>

        {/* User Profile Overview Header Card */}
        <div className="relative bg-surface-container-lowest rounded-2xl p-6 sm:p-8 shadow-sm overflow-hidden border border-surface-variant/40">
          {/* Faint Ambient Gradient Accent */}
          <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-gradient-to-br from-primary-fixed/30 via-secondary-fixed/10 to-transparent blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            {/* Left: User Identity Details */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
              <div className="relative group shrink-0">
                <div className="w-24 h-24 rounded-full p-1 bg-gradient-to-tr from-primary to-tertiary-fixed shadow-md flex items-center justify-center">
                  <Avatar
                    name={user?.full_name || 'User'}
                    src={user?.profile_image}
                    size="lg"
                    className="w-full h-full"
                  />
                </div>
                <div
                  className="absolute bottom-1 right-1 w-6 h-6 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-sm"
                  title="Active Account"
                >
                  <span
                    className="material-symbols-outlined text-xs"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    check
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="font-headline-lg text-headline-lg text-on-surface font-bold">
                    {user?.full_name || 'Account Owner'}
                  </h2>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm rounded-full">
                    <span
                      className="material-symbols-outlined text-sm"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      verified
                    </span>
                    Verified Member since {memberSinceYear}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-on-surface-variant font-body-md text-body-md">
                  <span className="flex items-center gap-1 text-on-surface font-semibold">
                    <span className="material-symbols-outlined text-primary text-base">
                      real_estate_agent
                    </span>
                    {user?.role === 'admin'
                      ? 'Administrator'
                      : user?.role === 'seller'
                        ? 'Property Seller'
                        : 'Home Buyer / Seller'}
                  </span>
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-outline-variant" />
                  <span className="flex items-center gap-1 text-on-surface-variant">
                    <span className="material-symbols-outlined text-base">
                      location_on
                    </span>
                    {user?.city ? `${user.city}, India` : 'India'}
                  </span>
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-outline-variant" />
                  <span className="text-tertiary font-label-sm text-label-sm bg-tertiary-fixed/60 px-2.5 py-0.5 rounded-full font-bold">
                    Active Account
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Stats Cluster */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 lg:gap-4 p-4 bg-surface-container-low rounded-2xl shrink-0">
              <div className="bg-surface-container-lowest px-4 py-3 rounded-xl shadow-xs text-center sm:text-left">
                <span className="font-label-caps text-label-caps uppercase text-outline">
                  Active
                </span>
                <div className="flex items-baseline justify-center sm:justify-start gap-1 mt-1">
                  <span className="font-headline-lg text-headline-lg text-primary font-bold">
                    {stats.published}
                  </span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    Live
                  </span>
                </div>
              </div>

              <div className="bg-surface-container-lowest px-4 py-3 rounded-xl shadow-xs text-center sm:text-left">
                <span className="font-label-caps text-label-caps uppercase text-outline">
                  Pending
                </span>
                <div className="flex items-baseline justify-center sm:justify-start gap-1 mt-1">
                  <span className="font-headline-lg text-headline-lg text-tertiary font-bold">
                    {stats.pending || 0}
                  </span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    Review
                  </span>
                </div>
              </div>

              <div className="bg-surface-container-lowest px-4 py-3 rounded-xl shadow-xs text-center sm:text-left">
                <span className="font-label-caps text-label-caps uppercase text-outline">
                  Engagement
                </span>
                <div className="flex items-baseline justify-center sm:justify-start gap-1 mt-1">
                  <span className="font-headline-lg text-headline-lg text-on-surface font-bold">
                    {stats.inquiries_received}
                  </span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    Inquiries
                  </span>
                </div>
              </div>

              <div className="bg-surface-container-lowest px-4 py-3 rounded-xl shadow-xs text-center sm:text-left">
                <span className="font-label-caps text-label-caps uppercase text-outline">
                  Reach
                </span>
                <div className="flex items-baseline justify-center sm:justify-start gap-1 mt-1">
                  <span className="font-headline-lg text-headline-lg text-on-surface font-bold">
                    {formattedViews}
                  </span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    Views
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Filter & Search Controls Header */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          {/* Tabs */}
          <div className="flex flex-wrap items-center gap-2 bg-surface-container-low p-1.5 rounded-full">
            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className={`px-5 py-2 rounded-full font-label-md text-label-md transition-all cursor-pointer ${
                activeTab === 'all'
                  ? 'bg-primary-fixed text-on-primary-fixed shadow-sm font-semibold'
                  : 'bg-surface-container-lowest text-on-surface-variant hover:text-on-surface'
              }`}
            >
              All Listings <span className="ml-1 opacity-80">({tabCounts.all})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('published')}
              className={`px-5 py-2 rounded-full font-label-md text-label-md transition-all cursor-pointer ${
                activeTab === 'published'
                  ? 'bg-primary-fixed text-on-primary-fixed shadow-sm font-semibold'
                  : 'bg-surface-container-lowest text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Published <span className="ml-1 opacity-80">({tabCounts.published})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('pending')}
              className={`px-5 py-2 rounded-full font-label-md text-label-md transition-all cursor-pointer ${
                activeTab === 'pending'
                  ? 'bg-primary-fixed text-on-primary-fixed shadow-sm font-semibold'
                  : 'bg-surface-container-lowest text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Pending <span className="ml-1 opacity-80">({tabCounts.pending})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('declined')}
              className={`px-5 py-2 rounded-full font-label-md text-label-md transition-all cursor-pointer ${
                activeTab === 'declined'
                  ? 'bg-primary-fixed text-on-primary-fixed shadow-sm font-semibold'
                  : 'bg-surface-container-lowest text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Declined <span className="ml-1 opacity-80">({tabCounts.declined})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('draft')}
              className={`px-5 py-2 rounded-full font-label-md text-label-md transition-all cursor-pointer ${
                activeTab === 'draft'
                  ? 'bg-primary-fixed text-on-primary-fixed shadow-sm font-semibold'
                  : 'bg-surface-container-lowest text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Drafts <span className="ml-1 opacity-80">({tabCounts.draft})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('archived')}
              className={`px-5 py-2 rounded-full font-label-md text-label-md transition-all cursor-pointer ${
                activeTab === 'archived'
                  ? 'bg-primary-fixed text-on-primary-fixed shadow-sm font-semibold'
                  : 'bg-surface-container-lowest text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Archived <span className="ml-1 opacity-80">({tabCounts.archived})</span>
            </button>
          </div>

          {/* Quick Search Input */}
          <div className="relative w-full md:w-80">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline text-lg pointer-events-none">
              search
            </span>
            <input
              className="w-full pl-11 pr-4 py-2.5 bg-surface-container-lowest rounded-full font-body-md text-body-md text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary shadow-sm transition-all border border-surface-variant/40"
              placeholder="Filter by title, address or locality..."
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Listings Management Grid */}
        {loading ? (
          <div className="grid grid-cols-1 gap-4">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="bg-surface-container-lowest rounded-2xl p-6 h-40 animate-pulse border border-surface-variant/40"
              />
            ))}
          </div>
        ) : filteredListings.length === 0 ? (
          <div className="bg-surface-container-lowest rounded-2xl p-12 text-center border border-surface-variant/40 shadow-xs">
            <EmptyState
              title={
                searchQuery
                  ? 'No matching listings found'
                  : activeTab === 'all'
                  ? 'No listings created yet'
                  : `No ${activeTab} listings`
              }
              message={
                searchQuery
                  ? 'Try clearing your search query or switching tabs.'
                  : 'Get started by creating your first property listing on RealEstate.'
              }
              actionLabel="+ Post Your First Ad"
              onAction={() => navigate('/add-listing')}
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:gap-6">
            {filteredListings.map((item) => {
              const firstImg =
                item.images && item.images.length > 0
                  ? item.images[0].url
                  : '/placeholder.svg';

              const isArchived = item.status === 'archived';
              const isPending = item.status === 'pending';
              const isDeclined = item.status === 'declined';
              const isPublished = item.active && item.status === 'active';

              const statusBadgeType = isArchived
                ? 'archived'
                : isPending
                  ? 'pending'
                  : isDeclined
                    ? 'declined'
                    : isPublished
                      ? 'published'
                      : 'draft';

              return (
                <div
                  key={item.id}
                  className="bg-surface-container-lowest rounded-2xl border border-surface-variant/40 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col md:flex-row items-stretch"
                >
                  {/* Photo & Status */}
                  <div className="md:w-64 h-48 md:h-auto bg-surface-container relative shrink-0 overflow-hidden">
                    <img
                      src={firstImg}
                      alt={item.title || item.address}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.src = '/placeholder.svg';
                      }}
                    />
                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <StatusBadge status={statusBadgeType} />
                      <span className="px-2.5 py-1 rounded-full bg-inverse-surface/75 text-inverse-on-surface font-label-caps text-label-caps uppercase backdrop-blur-xs">
                        {item.type === 'rent' ? 'Rent' : 'Sale'}
                      </span>
                    </div>
                  </div>

                  {/* Details Container */}
                  <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                        <span className="font-headline-md text-headline-md font-bold text-on-surface">
                          {formatPrice(item.price, item.type)}
                        </span>
                        <span className="font-label-caps text-label-caps text-outline uppercase">
                          ID: #{item.id}
                        </span>
                      </div>

                      <h3 className="font-headline-sm text-headline-sm font-semibold text-on-surface truncate">
                        {item.title || item.address}
                      </h3>

                      <p className="font-body-md text-body-md text-on-surface-variant flex items-center gap-1.5 truncate">
                        <span className="material-symbols-outlined text-[18px] text-primary shrink-0">
                          location_on
                        </span>
                        <span className="truncate">{item.address}</span>
                      </p>

                      {/* Specs and Metrics Strip */}
                      <div className="flex flex-wrap items-center gap-3 pt-2 text-on-surface-variant font-label-sm text-label-sm">
                        <span className="inline-flex items-center gap-1 bg-surface-container px-2.5 py-1 rounded-lg">
                          <span className="material-symbols-outlined text-[16px] text-primary">
                            bed
                          </span>
                          {item.bedroom || 0} Beds
                        </span>

                        <span className="inline-flex items-center gap-1 bg-surface-container px-2.5 py-1 rounded-lg">
                          <span className="material-symbols-outlined text-[16px] text-primary">
                            bathtub
                          </span>
                          {item.bathroom || 0} Baths
                        </span>

                        {item.area ? (
                          <span className="inline-flex items-center gap-1 bg-surface-container px-2.5 py-1 rounded-lg">
                            <span className="material-symbols-outlined text-[16px] text-primary">
                              square_foot
                            </span>
                            {formatArea(item.area)}
                          </span>
                        ) : null}

                        <span className="inline-flex items-center gap-1 bg-surface-container px-2.5 py-1 rounded-lg">
                          <span className="material-symbols-outlined text-[16px] text-primary">
                            visibility
                          </span>
                          {item.view_count || 0} views
                        </span>

                        <span className="inline-flex items-center gap-1 bg-secondary-fixed/50 text-on-secondary-fixed px-2.5 py-1 rounded-lg font-semibold">
                          <span className="material-symbols-outlined text-[16px]">
                            mail
                          </span>
                          {item.inquiry_count || 0} inquiries
                        </span>
                      </div>

                      {isPending && (
                        <div className="mt-2 p-3 rounded-xl bg-secondary-fixed/50 border border-primary/15 text-on-secondary-fixed text-body-sm">
                          Awaiting admin verification. Once approved, this listing will appear publicly on the site.
                        </div>
                      )}

                      {isDeclined && (
                        <div className="mt-2 p-3 rounded-xl bg-error-container/60 border border-error/20 text-on-error-container text-body-sm">
                          <strong className="font-semibold text-error">Declined Reason:</strong>{' '}
                          {item.rejection_reason || 'Please review your listing details and resubmit.'}{' '}
                          <span className="text-on-surface-variant">Click Edit to update &amp; resubmit for verification.</span>
                        </div>
                      )}
                    </div>

                    {/* Action Buttons Row */}
                    <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-surface-variant/40">
                      <Link
                        to={`/view-listing/${item.id}`}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface font-label-md text-label-md transition-colors"
                      >
                        <span className="material-symbols-outlined text-[18px]">
                          visibility
                        </span>
                        <span>View</span>
                      </Link>

                      <Link
                        to={`/edit-listing/${item.id}`}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary-fixed hover:bg-primary-fixed-dim text-on-primary-fixed font-label-md text-label-md transition-colors"
                      >
                        <span className="material-symbols-outlined text-[18px]">
                          edit
                        </span>
                        <span>Edit</span>
                      </Link>

                      <button
                        type="button"
                        onClick={() => handleToggleArchive(item.id)}
                        disabled={archivingId === item.id}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface-variant font-label-md text-label-md transition-colors cursor-pointer"
                        title={isArchived ? 'Restore listing to active' : 'Archive listing'}
                      >
                        <span className="material-symbols-outlined text-[18px]">
                          {isArchived ? 'unarchive' : 'archive'}
                        </span>
                        <span>{isArchived ? 'Restore' : 'Archive'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-error-container/60 hover:bg-error-container text-error font-label-md text-label-md transition-colors cursor-pointer ml-auto"
                        title="Delete listing"
                      >
                        <span className="material-symbols-outlined text-[18px]">
                          delete
                        </span>
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Empty State / Support Hint */}
        <div className="bg-surface-container-low rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 border border-surface-variant/40">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-surface-container-lowest flex items-center justify-center text-primary shadow-sm shrink-0">
              <span className="material-symbols-outlined text-2xl">help</span>
            </div>
            <div>
              <h4 className="font-headline-sm text-headline-sm text-on-surface">
                Need help managing your properties or inquiries?
              </h4>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Direct buyer inquiries are saved to your account and forwarded to your registered email.
              </p>
            </div>
          </div>
          <Link
            to="/add-listing"
            className="px-5 py-2.5 bg-surface-container-lowest hover:bg-surface-container text-on-surface font-label-md text-label-md rounded-full shadow-sm transition-colors whitespace-nowrap"
          >
            + Add Another Property
          </Link>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <Modal
          open={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          title="Delete Property Listing"
          footer={
            <div className="flex items-center justify-end gap-3 w-full">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-5 py-2.5 bg-surface-container-low hover:bg-surface-container text-on-surface font-label-md text-label-md rounded-full transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleting}
                className="px-6 py-2.5 bg-error text-on-error hover:bg-on-error-container font-label-md text-label-md rounded-full shadow-sm transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {deleting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-on-error border-t-transparent rounded-full animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <span>Delete Permanently</span>
                )}
              </button>
            </div>
          }
        >
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-full bg-error-container text-error flex items-center justify-center mb-2">
              <span className="material-symbols-outlined text-2xl">warning</span>
            </div>
            <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
              Are you sure you want to delete{' '}
              <strong className="text-on-surface">
                '{deleteTarget.title || deleteTarget.address}'
              </strong>
              ? This action cannot be undone. All photos, inquiries, and analytics data associated with this listing will be permanently removed.
            </p>
          </div>
        </Modal>
      )}
    </div>
  );
}