import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { formatPrice, formatArea, timeAgo } from '../lib/formatters';
import { Avatar, StatusBadge, Modal, Toast, EmptyState } from '../components/ui';

const TABS = [
  { key: 'pending', label: 'Pending Review' },
  { key: 'active', label: 'Approved' },
  { key: 'declined', label: 'Declined' },
  { key: 'all', label: 'All Listings' },
];

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    pending: 0,
    approved: 0,
    declined: 0,
    drafts: 0,
    archived: 0,
    total_listings: 0,
    total_users: 0,
  });
  const [listings, setListings] = useState([]);
  const [activeTab, setActiveTab] = useState('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState(null);

  // Decline modal state
  const [declineTarget, setDeclineTarget] = useState(null);
  const [declineReason, setDeclineReason] = useState('');
  const [declineError, setDeclineError] = useState('');

  // Toast state
  const [toast, setToast] = useState({ visible: false, message: '', type: 'info' });
  const showToast = (message, type = 'info') => {
    setToast({ visible: true, message, type });
  };

  const fetchDashboard = useCallback(async (tab, search) => {
    setLoading(true);
    try {
      const [statsRes, listingsRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/listings', {
          params: {
            status: tab,
            ...(search ? { search } : {}),
          },
        }),
      ]);
      setStats(statsRes.data);
      setListings(Array.isArray(listingsRes.data) ? listingsRes.data : []);
    } catch (err) {
      console.error('Failed to load admin dashboard:', err);
      showToast(err.response?.data?.message || 'Failed to load admin dashboard', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard(activeTab, appliedSearch);
  }, [activeTab, appliedSearch, fetchDashboard]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setAppliedSearch(searchQuery.trim());
  };

  const handleApprove = async (listing) => {
    setActionId(listing.id);
    try {
      const res = await api.patch(`/admin/listings/${listing.id}/approve`);
      if (res.data?.warning) {
        showToast(res.data.warning, 'info');
      } else {
        showToast(res.data?.message || 'Listing approved and live', 'success');
      }
      await fetchDashboard(activeTab, appliedSearch);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to approve listing', 'error');
    } finally {
      setActionId(null);
    }
  };

  const openDeclineModal = (listing) => {
    setDeclineTarget(listing);
    setDeclineReason(listing.rejection_reason || '');
    setDeclineError('');
  };

  const handleConfirmDecline = async (e) => {
    e.preventDefault();
    if (!declineTarget) return;

    const trimmed = declineReason.trim();
    if (trimmed.length < 5) {
      setDeclineError('Please enter a decline reason (at least 5 characters).');
      return;
    }

    setActionId(declineTarget.id);
    setDeclineError('');
    try {
      const res = await api.patch(`/admin/listings/${declineTarget.id}/decline`, {
        reason: trimmed,
      });
      setDeclineTarget(null);
      setDeclineReason('');
      if (res.data?.warning) {
        showToast(res.data.warning, 'info');
      } else {
        showToast(res.data?.message || 'Listing declined', 'success');
      }
      await fetchDashboard(activeTab, appliedSearch);
    } catch (err) {
      setDeclineError(err.response?.data?.message || 'Failed to decline listing');
    } finally {
      setActionId(null);
    }
  };

  const tabCount = (key) => {
    if (key === 'pending') return stats.pending;
    if (key === 'active') return stats.approved;
    if (key === 'declined') return stats.declined;
    return stats.total_listings;
  };

  return (
    <div className="w-full min-h-screen bg-surface pt-20 pb-16">
      <Toast
        message={toast.message}
        type={toast.type}
        visible={toast.visible}
        onDismiss={() => setToast((prev) => ({ ...prev, visible: false }))}
      />

      <div className="w-full max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-8">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-outline">
              <span className="font-label-caps text-label-caps uppercase tracking-wider">
                Admin Console
              </span>
              <span className="text-xs">/</span>
              <span className="font-label-caps text-label-caps uppercase tracking-wider text-primary font-bold">
                Property Verification
              </span>
            </div>
            <h1 className="font-headline-xl text-headline-xl-mobile md:text-headline-xl text-on-surface tracking-tight">
              Listing Verification Dashboard
            </h1>
            <p className="font-body-md text-body-md text-on-surface-variant">
              Review submitted properties before they go live. Owners are notified automatically on approve or decline.
            </p>
          </div>

          <button
            type="button"
            onClick={() => fetchDashboard(activeTab, appliedSearch)}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-surface-container-lowest border border-surface-variant hover:bg-surface-container text-on-surface font-label-md text-label-md rounded-full shadow-xs transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">refresh</span>
            <span>Refresh</span>
          </button>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-surface-container-lowest rounded-2xl p-5 border border-surface-variant/60 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="font-label-caps text-label-caps uppercase text-outline">
                Pending Review
              </span>
              <span className="w-9 h-9 rounded-xl bg-secondary-fixed text-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]">hourglass_top</span>
              </span>
            </div>
            <p className="font-headline-xl text-headline-xl text-primary font-bold">
              {stats.pending}
            </p>
          </div>

          <div className="bg-surface-container-lowest rounded-2xl p-5 border border-surface-variant/60 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="font-label-caps text-label-caps uppercase text-outline">
                Approved Live
              </span>
              <span className="w-9 h-9 rounded-xl bg-primary-fixed text-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]">verified</span>
              </span>
            </div>
            <p className="font-headline-xl text-headline-xl text-on-surface font-bold">
              {stats.approved}
            </p>
          </div>

          <div className="bg-surface-container-lowest rounded-2xl p-5 border border-surface-variant/60 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="font-label-caps text-label-caps uppercase text-outline">
                Declined
              </span>
              <span className="w-9 h-9 rounded-xl bg-error-container text-error flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]">cancel</span>
              </span>
            </div>
            <p className="font-headline-xl text-headline-xl text-error font-bold">
              {stats.declined}
            </p>
          </div>

          <div className="bg-surface-container-lowest rounded-2xl p-5 border border-surface-variant/60 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <span className="font-label-caps text-label-caps uppercase text-outline">
                Total Users
              </span>
              <span className="w-9 h-9 rounded-xl bg-tertiary-fixed text-tertiary flex items-center justify-center">
                <span className="material-symbols-outlined text-[20px]">group</span>
              </span>
            </div>
            <p className="font-headline-xl text-headline-xl text-on-surface font-bold">
              {stats.total_users}
            </p>
          </div>
        </div>

        {/* Tabs & Search */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2 bg-surface-container-low p-1.5 rounded-full">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`px-5 py-2 rounded-full font-label-md text-label-md transition-all cursor-pointer ${
                  activeTab === tab.key
                    ? 'bg-primary text-on-primary shadow-sm font-semibold'
                    : 'bg-surface-container-lowest text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {tab.label} <span className="ml-1 opacity-80">({tabCount(tab.key)})</span>
              </button>
            ))}
          </div>

          <form onSubmit={handleSearchSubmit} className="relative w-full lg:w-96 flex gap-2">
            <div className="relative flex-1">
              <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline text-lg pointer-events-none">
                search
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title, address, or owner email..."
                className="w-full pl-11 pr-4 py-2.5 bg-surface-container-lowest rounded-full font-body-md text-body-md text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary shadow-xs border border-surface-variant/60"
              />
            </div>
            {appliedSearch && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setAppliedSearch('');
                }}
                className="px-4 py-2 rounded-full bg-surface-container hover:bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm cursor-pointer"
              >
                Clear
              </button>
            )}
          </form>
        </div>

        {/* Listings List */}
        {loading ? (
          <div className="grid grid-cols-1 gap-4">
            {[...Array(3)].map((_, idx) => (
              <div
                key={idx}
                className="bg-surface-container-lowest rounded-2xl p-6 h-44 animate-pulse border border-surface-variant/50"
              />
            ))}
          </div>
        ) : listings.length === 0 ? (
          <div className="bg-surface-container-lowest rounded-2xl p-12 text-center border border-surface-variant/50 shadow-xs">
            <EmptyState
              icon={activeTab === 'pending' ? 'task_alt' : 'search_off'}
              title={
                activeTab === 'pending'
                  ? 'No properties awaiting verification'
                  : 'No listings found for this filter'
              }
              description={
                activeTab === 'pending'
                  ? 'All submitted properties have been reviewed. New submissions will appear here.'
                  : 'Try switching tabs or clearing your search query.'
              }
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5">
            {listings.map((item) => {
              const firstImg =
                item.images && item.images.length > 0
                  ? item.images[0].url
                  : '/placeholder.svg';
              const isBusy = actionId === item.id;
              const statusKey = item.status || (item.active ? 'active' : 'draft');

              return (
                <div
                  key={item.id}
                  className="bg-surface-container-lowest rounded-2xl border border-surface-variant/60 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col lg:flex-row"
                >
                  {/* Thumbnail */}
                  <div className="lg:w-72 h-52 lg:h-auto bg-surface-container relative shrink-0 overflow-hidden">
                    <img
                      src={firstImg}
                      alt={item.title || item.address}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.src = '/placeholder.svg';
                      }}
                    />
                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <StatusBadge status={statusKey} />
                      <span className="px-2.5 py-1 rounded-full bg-inverse-surface/75 text-inverse-on-surface font-label-caps text-label-caps uppercase backdrop-blur-xs">
                        {item.type === 'rent' ? 'Rent' : 'Sale'}
                      </span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="font-headline-md text-headline-md font-bold text-primary">
                          {formatPrice(item.price, item.type)}
                        </span>
                        <span className="font-label-caps text-label-caps text-outline uppercase">
                          ID #{item.id} • {timeAgo(item.created_at)}
                        </span>
                      </div>

                      <h3 className="font-headline-sm text-headline-sm font-semibold text-on-surface">
                        {item.title || item.address}
                      </h3>

                      <p className="font-body-md text-body-md text-on-surface-variant flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[18px] text-primary shrink-0">
                          location_on
                        </span>
                        <span>{item.address}</span>
                      </p>

                      {/* Specs */}
                      <div className="flex flex-wrap items-center gap-2 pt-1 text-on-surface-variant font-label-sm text-label-sm">
                        {item.property_type && (
                          <span className="bg-surface-container px-2.5 py-1 rounded-lg">
                            {item.property_type}
                          </span>
                        )}
                        <span className="bg-surface-container px-2.5 py-1 rounded-lg">
                          {item.bedroom || 0} Beds
                        </span>
                        <span className="bg-surface-container px-2.5 py-1 rounded-lg">
                          {item.bathroom || 0} Baths
                        </span>
                        {item.area ? (
                          <span className="bg-surface-container px-2.5 py-1 rounded-lg">
                            {formatArea(item.area)}
                          </span>
                        ) : null}
                        <span className="bg-surface-container px-2.5 py-1 rounded-lg">
                          {item.images?.length || 0} Photo{(item.images?.length || 0) === 1 ? '' : 's'}
                        </span>
                      </div>

                      {/* Owner Info */}
                      <div className="flex items-center gap-3 pt-2">
                        <Avatar
                          name={item.owner_name || 'Owner'}
                          src={item.owner_profile_image}
                          size="xs"
                        />
                        <div className="min-w-0">
                          <p className="font-label-sm text-label-sm text-on-surface truncate">
                            {item.owner_name || 'Property Owner'}
                          </p>
                          <p className="font-body-sm text-body-sm text-outline truncate">
                            {item.owner_email || 'No email'}
                          </p>
                        </div>
                      </div>

                      {/* Rejection Reason if Declined */}
                      {statusKey === 'declined' && item.rejection_reason && (
                        <div className="mt-2 p-3 rounded-xl bg-error-container/50 border border-error/20 text-on-error-container text-body-sm">
                          <strong className="font-semibold">Decline Reason:</strong>{' '}
                          {item.rejection_reason}
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-surface-variant/50">
                      <Link
                        to={`/view-listing/${item.id}`}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface font-label-md text-label-md transition-colors"
                      >
                        <span className="material-symbols-outlined text-[18px]">
                          visibility
                        </span>
                        <span>Preview</span>
                      </Link>

                      {statusKey !== 'active' && (
                        <button
                          type="button"
                          onClick={() => handleApprove(item)}
                          disabled={isBusy}
                          className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-primary hover:bg-secondary-container text-on-primary font-label-md text-label-md shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                        >
                          {isBusy ? (
                            <span className="w-4 h-4 border-2 border-on-primary border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <span className="material-symbols-outlined text-[18px]">
                              check_circle
                            </span>
                          )}
                          <span>Approve</span>
                        </button>
                      )}

                      {statusKey !== 'declined' && (
                        <button
                          type="button"
                          onClick={() => openDeclineModal(item)}
                          disabled={isBusy}
                          className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-error-container/80 hover:bg-error-container text-error font-label-md text-label-md transition-colors cursor-pointer disabled:opacity-50"
                        >
                          <span className="material-symbols-outlined text-[18px]">
                            cancel
                          </span>
                          <span>Decline</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Decline Modal (mandatory reason) */}
      <Modal
        open={Boolean(declineTarget)}
        onClose={() => !actionId && setDeclineTarget(null)}
        title="Decline Property Listing"
        footer={
          <div className="flex items-center justify-end gap-3 w-full">
            <button
              type="button"
              onClick={() => setDeclineTarget(null)}
              disabled={Boolean(actionId)}
              className="px-5 py-2.5 bg-surface-container-low hover:bg-surface-container text-on-surface font-label-md text-label-md rounded-full transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="decline-listing-form"
              disabled={Boolean(actionId)}
              className="px-6 py-2.5 bg-error text-on-error hover:bg-on-error-container font-label-md text-label-md rounded-full shadow-sm transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {actionId ? (
                <>
                  <span className="w-4 h-4 border-2 border-on-error border-t-transparent rounded-full animate-spin" />
                  <span>Declining...</span>
                </>
              ) : (
                <span>Confirm Decline</span>
              )}
            </button>
          </div>
        }
      >
        <form id="decline-listing-form" onSubmit={handleConfirmDecline} className="space-y-4">
          <p className="font-body-md text-body-md text-on-surface-variant">
            Provide a clear reason for declining{' '}
            <strong className="text-on-surface">
              {declineTarget?.title || declineTarget?.address}
            </strong>
            . This reason will be shown to the owner and sent via email.
          </p>

          {declineError && (
            <div className="p-3 rounded-xl bg-error-container text-on-error-container text-body-sm">
              {declineError}
            </div>
          )}

          <div>
            <label
              htmlFor="decline-reason"
              className="block font-label-sm text-label-sm font-semibold text-on-surface mb-1.5"
            >
              Reason for Decline <span className="text-error">*</span>
            </label>
            <textarea
              id="decline-reason"
              rows={4}
              required
              minLength={5}
              placeholder="e.g. Photos are blurry / price seems incorrect / incomplete address details."
              value={declineReason}
              onChange={(e) => setDeclineReason(e.target.value)}
              className="w-full p-3.5 rounded-xl bg-surface-container-low border border-outline-variant text-body-md text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-error transition-all resize-none"
            />
            <p className="mt-1 text-xs text-outline">Minimum 5 characters required.</p>
          </div>
        </form>
      </Modal>
    </div>
  );
}
