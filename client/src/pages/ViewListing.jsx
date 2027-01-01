import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatPrice, formatArea, pricePerSqft, timeAgo, calcEMI, formatEMI } from '../lib/formatters';
import { Avatar, Toast, Modal } from '../components/ui';

const TOUR_WINDOWS = ['Sat Morning', 'Sat Afternoon', 'Sun Morning', 'Weekday Evening'];

export default function ViewListing() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading: authLoading } = useAuth();

  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Favorites state
  const [isSaved, setIsSaved] = useState(false);
  const [savingFav, setSavingFav] = useState(false);

  // Gallery state
  const [currentImgIndex, setCurrentImgIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  // Share state
  const [toastMessage, setToastMessage] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const [toastType, setToastType] = useState('info');

  // Contact owner form state
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    message: '',
    tour_window: 'Sat Morning',
  });
  const [submittingInquiry, setSubmittingInquiry] = useState(false);
  const [inquirySuccess, setInquirySuccess] = useState(false);
  const [inquiryError, setInquiryError] = useState('');

  // Load listing details & favorite status
  useEffect(() => {
    async function fetchListingData() {
      setLoading(true);
      try {
        const res = await api.get(`/listings/${id}`);
        setListing(res.data);

        // Pre-fill contact form if user is logged in
        if (user) {
          setFormData((prev) => ({
            ...prev,
            name: user.full_name || user.name || '',
            email: user.email || '',
            message: `Hi ${res.data.owner_name || 'Owner'}, I am interested in viewing ${res.data.title || res.data.address}. Is it available for a private tour?`,
          }));
        } else {
          setFormData((prev) => ({
            ...prev,
            message: `Hi, I am interested in viewing ${res.data.title || res.data.address}. Is it available for a private tour?`,
          }));
        }

        // Fetch favorite status if user is authenticated
        if (user) {
          try {
            const favRes = await api.get('/favorites/ids');
            if (Array.isArray(favRes.data)) {
              setIsSaved(favRes.data.includes(Number(id)));
            }
          } catch {
            // Ignore error if not logged in or endpoint fails
          }
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
            'This listing is not available or may be an unpublished draft.'
        );
      } finally {
        setLoading(false);
      }
    }

    fetchListingData();
  }, [id, user]);

  const showToast = (message, type = 'info') => {
    setToastMessage(message);
    setToastType(type);
    setToastVisible(true);
  };

  // Toggle favorite
  const handleToggleFavorite = async () => {
    if (!user) {
      navigate('/sign-in');
      return;
    }
    if (savingFav) return;

    setSavingFav(true);
    const previousState = isSaved;
    setIsSaved(!previousState);

    try {
      const res = await api.post(`/favorites/${id}`);
      setIsSaved(res.data.favorited);
      showToast(
        res.data.favorited ? 'Listing saved to favorites' : 'Listing removed from favorites',
        'success'
      );
    } catch {
      setIsSaved(previousState);
      showToast('Failed to update favorite', 'error');
    } finally {
      setSavingFav(false);
    }
  };

  // Share listing
  const handleShare = async () => {
    const shareTitle = listing?.title || listing?.address || 'Check out this property';
    const shareText = `Check out this listing on RealEstate: ${shareTitle}`;
    const shareUrl = window.location.href;

    if (navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: shareUrl,
        });
      } catch (err) {
        if (err.name !== 'AbortError') {
          await navigator.clipboard.writeText(shareUrl);
          showToast('Link copied to clipboard!', 'success');
        }
      }
    } else {
      await navigator.clipboard.writeText(shareUrl);
      showToast('Link copied to clipboard!', 'success');
    }
  };

  // Submit inquiry (logged-in users only; backend derives sender name/email from account)
  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/sign-in', { state: { from: location } });
      return;
    }

    setInquiryError('');
    setSubmittingInquiry(true);

    try {
      await api.post(`/listings/${id}/inquiries`, {
        phone: formData.phone || null,
        message: formData.message,
        tour_window: formData.tour_window,
      });

      setInquirySuccess(true);
      showToast('Message emailed to property owner!', 'success');
    } catch (err) {
      const errorMessage =
        err.response?.data?.message || 'Failed to send inquiry. Please try again later.';
      setInquiryError(errorMessage);
      showToast(errorMessage, 'error');
    } finally {
      setSubmittingInquiry(false);
    }
  };

  if (loading) {
    return (
      <div className="pt-32 pb-20 flex items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="pt-36 pb-20 px-4 max-w-lg mx-auto text-center">
        <div className="w-16 h-16 bg-error-container text-error rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="material-symbols-outlined text-3xl">error</span>
        </div>
        <h2 className="font-headline-lg text-headline-lg text-on-surface font-bold mb-2">
          Listing Unavailable
        </h2>
        <p className="font-body-md text-body-md text-on-surface-variant mb-6">
          {error}
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 bg-primary hover:bg-secondary text-on-primary px-6 py-2.5 rounded-full font-label-md text-label-md shadow-md transition-all"
        >
          <span className="material-symbols-outlined text-lg">search</span>
          <span>Browse Active Listings</span>
        </Link>
      </div>
    );
  }

  const images =
    listing.images && listing.images.length > 0
      ? listing.images
      : [{ id: 0, url: '/placeholder.svg' }];

  const isOwner = user && (user.id === listing.user_id || listing.is_owner);
  const emiValue = listing.type !== 'rent' ? calcEMI(listing.price) : 0;

  // Build Key Facts
  const keyFacts = [
    listing.property_type
      ? {
          label: 'Property Type',
          value: listing.property_type,
          icon: 'villa',
        }
      : null,
    listing.year_built || listing.built_in
      ? {
          label: 'Year Built',
          value: String(listing.year_built || listing.built_in),
          icon: 'calendar_month',
        }
      : null,
    listing.ownership_tenure
      ? {
          label: 'Tenure',
          value: listing.ownership_tenure,
          icon: 'verified_user',
        }
      : null,
    listing.parking !== null && listing.parking !== undefined && listing.parking > 0
      ? {
          label: 'Parking',
          value: `${listing.parking} Spot${listing.parking > 1 ? 's' : ''}`,
          icon: 'directions_car',
        }
      : null,
    listing.hoa_fee || listing.hoa
      ? {
          label: 'Maintenance / HOA',
          value: `₹${new Intl.NumberFormat('en-IN').format(listing.hoa_fee || listing.hoa)} / mo`,
          icon: 'receipt_long',
        }
      : null,
    pricePerSqft(listing.price, listing.area)
      ? {
          label: 'Price / Sqft',
          value: pricePerSqft(listing.price, listing.area),
          icon: 'payments',
        }
      : null,
    listing.lot_size
      ? {
          label: 'Lot Size',
          value: formatArea(listing.lot_size),
          icon: 'straighten',
        }
      : null,
    listing.furnished !== null && listing.furnished !== undefined
      ? {
          label: 'Furnishing',
          value: listing.furnished ? 'Furnished' : 'Unfurnished',
          icon: 'chair',
        }
      : null,
    listing.pets_allowed !== null && listing.pets_allowed !== undefined
      ? {
          label: 'Pet Policy',
          value: listing.pets_allowed ? 'Pets Allowed' : 'No Pets',
          icon: 'pets',
        }
      : null,
    listing.view_count > 0
      ? {
          label: 'Total Views',
          value: `${new Intl.NumberFormat('en-IN').format(listing.view_count)} views`,
          icon: 'visibility',
        }
      : null,
  ].filter(Boolean);

  const amenitiesList = Array.isArray(listing.amenities)
    ? listing.amenities
    : [];

  const mainImage = images[currentImgIndex] || images[0];

  return (
    <div className="w-full min-h-screen bg-surface">
      <Toast
        message={toastMessage}
        type={toastType}
        visible={toastVisible}
        onDismiss={() => setToastVisible(false)}
      />

      {/* Top Utility Bar: Breadcrumbs & Save / Share Actions */}
      <div className="w-full px-6 lg:px-12 py-4 bg-surface-container-low border-b border-surface-variant flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <nav className="flex items-center gap-2 text-on-surface-variant font-label-md text-label-md overflow-x-auto whitespace-nowrap">
          <Link to="/" className="hover:text-primary transition-colors">
            Home
          </Link>
          <span className="text-outline-variant font-normal">/</span>
          <Link
            to={listing.type === 'rent' ? '/rent' : '/'}
            className="hover:text-primary transition-colors"
          >
            {listing.type === 'rent' ? 'For Rent' : 'For Sale'}
          </Link>
          <span className="text-outline-variant font-normal">/</span>
          <span className="text-on-surface font-semibold truncate max-w-[280px]">
            {listing.title || listing.address}
          </span>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleToggleFavorite}
            disabled={savingFav}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl transition-all shadow-sm font-label-md text-label-md cursor-pointer active:scale-95 ${
              isSaved
                ? 'bg-error-container text-error hover:bg-error/20'
                : 'bg-surface-container-lowest text-on-surface hover:text-primary hover:bg-secondary-fixed/40'
            }`}
          >
            <span
              className={`material-symbols-outlined text-[20px] transition-transform ${
                isSaved ? 'text-error' : ''
              }`}
              style={{ fontVariationSettings: isSaved ? "'FILL' 1" : "'FILL' 0" }}
            >
              favorite
            </span>
            <span>{isSaved ? 'Saved' : 'Save Property'}</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-surface-container-lowest text-on-surface hover:text-primary hover:bg-secondary-fixed/40 transition-all shadow-sm font-label-md text-label-md cursor-pointer active:scale-95"
          >
            <span className="material-symbols-outlined text-[20px]">share</span>
            <span>Share Listing</span>
          </button>
        </div>
      </div>

      {/* Main Container */}
      {(listing.status === 'pending' || listing.status === 'declined' || listing.status === 'draft') && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-4">
          <div
            className={`rounded-2xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border ${
              listing.status === 'declined'
                ? 'bg-error-container/70 border-error/25 text-on-error-container'
                : listing.status === 'pending'
                  ? 'bg-secondary-fixed/70 border-primary/20 text-on-secondary-fixed'
                  : 'bg-tertiary-fixed/70 border-tertiary/20 text-on-tertiary-fixed'
            }`}
          >
            <div className="flex items-start gap-3">
              <span className="material-symbols-outlined text-[22px] shrink-0 mt-0.5">
                {listing.status === 'declined'
                  ? 'cancel'
                  : listing.status === 'pending'
                    ? 'hourglass_top'
                    : 'edit_note'}
              </span>
              <div>
                <p className="font-label-md text-label-md font-bold">
                  {listing.status === 'declined'
                    ? 'This listing was declined by admin'
                    : listing.status === 'pending'
                      ? 'Pending admin verification — not live yet'
                      : 'Unpublished draft — only visible to you'}
                </p>
                {listing.status === 'declined' && listing.rejection_reason ? (
                  <p className="font-body-sm text-body-sm mt-0.5">
                    <strong>Reason:</strong> {listing.rejection_reason}
                  </p>
                ) : (
                  <p className="font-body-sm text-body-sm opacity-90 mt-0.5">
                    {listing.status === 'pending'
                      ? 'Once verified and approved by an admin, this property will be shown publicly.'
                      : 'Submit this listing for verification from the edit screen to request approval.'}
                  </p>
                )}
              </div>
            </div>
            {listing.is_admin && (
              <Link
                to="/admin"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-on-primary font-label-sm text-label-sm hover:bg-secondary transition-colors shrink-0"
              >
                <span className="material-symbols-outlined text-[16px]">shield</span>
                <span>Open Admin Panel</span>
              </Link>
            )}
          </div>
        </div>
      )}
      <div className="w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-12 py-8 flex flex-col gap-10">
        {/* Owner Draft Preview Mode Banner */}
        {!listing.active && isOwner && (
          <div className="bg-tertiary-fixed/40 border border-tertiary-fixed rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-tertiary text-2xl">
                info
              </span>
              <div>
                <p className="font-label-md text-label-md font-bold text-on-tertiary-fixed">
                  Draft Preview Mode
                </p>
                <p className="font-body-sm text-body-sm text-on-tertiary-fixed-variant">
                  This listing is currently saved as a draft and is visible only to you as the owner.
                </p>
              </div>
            </div>
            <Link
              to={`/edit-listing/${listing.id}`}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-primary text-on-primary hover:bg-secondary font-label-md text-label-md shadow-sm transition-all whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-lg">edit</span>
              <span>Edit & Publish</span>
            </Link>
          </div>
        )}

        {/* Mosaic Photo Gallery */}
        <div className="relative w-full rounded-2xl sm:rounded-3xl overflow-hidden shadow-md bg-surface-container">
          {images.length >= 5 ? (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-2 p-2 h-[420px] sm:h-[520px] md:h-[600px]">
              {/* Large Main Showcase Image (Left - 7 cols) */}
              <div
                className="relative md:col-span-7 h-full rounded-xl sm:rounded-2xl overflow-hidden group cursor-pointer"
                onClick={() => setLightboxOpen(true)}
              >
                <img
                  src={mainImage.url}
                  alt={listing.title || listing.address}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  onError={(e) => {
                    e.currentTarget.src = '/placeholder.svg';
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-inverse-surface/60 via-transparent to-transparent opacity-80 group-hover:opacity-60 transition-opacity" />

                {/* Left/Right carousel controls on main showcase */}
                {images.length > 1 && (
                  <div className="absolute inset-y-0 left-4 flex items-center">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setCurrentImgIndex((prev) =>
                          prev === 0 ? images.length - 1 : prev - 1
                        );
                      }}
                      className="w-10 h-10 rounded-full bg-surface-container-lowest/80 hover:bg-surface-container-lowest text-on-surface flex items-center justify-center shadow-md backdrop-blur-md transition-all hover:scale-110 active:scale-90"
                      aria-label="Previous image"
                    >
                      <span className="material-symbols-outlined text-[22px]">
                        chevron_left
                      </span>
                    </button>
                  </div>
                )}
                {images.length > 1 && (
                  <div className="absolute inset-y-0 right-4 flex items-center md:hidden">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setCurrentImgIndex((prev) =>
                          prev === images.length - 1 ? 0 : prev + 1
                        );
                      }}
                      className="w-10 h-10 rounded-full bg-surface-container-lowest/80 hover:bg-surface-container-lowest text-on-surface flex items-center justify-center shadow-md backdrop-blur-md transition-all hover:scale-110 active:scale-90"
                      aria-label="Next image"
                    >
                      <span className="material-symbols-outlined text-[22px]">
                        chevron_right
                      </span>
                    </button>
                  </div>
                )}

                <div className="absolute bottom-4 left-5 flex items-center gap-2">
                  <span className="bg-surface-container-lowest/90 backdrop-blur-md text-on-surface font-label-caps text-label-caps px-3 py-1 rounded-full uppercase tracking-wider shadow-sm">
                    Primary Cover
                  </span>
                </div>
              </div>

              {/* Right 4-Grid Balanced Photos (5 cols) */}
              <div className="hidden md:grid md:col-span-5 grid-cols-2 grid-rows-2 gap-2 h-full">
                {images.slice(1, 5).map((img, idx) => (
                  <div
                    key={img.id || idx}
                    className="relative h-full rounded-xl overflow-hidden group cursor-pointer"
                    onClick={() => {
                      setCurrentImgIndex(idx + 1);
                      setLightboxOpen(true);
                    }}
                  >
                    <img
                      src={img.url}
                      alt={`Photo ${idx + 2}`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                      onError={(e) => {
                        e.currentTarget.src = '/placeholder.svg';
                      }}
                    />
                    <div className="absolute inset-0 bg-inverse-surface/10 group-hover:bg-transparent transition-colors" />
                    <span className="absolute bottom-3 left-3 bg-inverse-surface/60 backdrop-blur-md text-surface-container-lowest font-label-caps text-label-caps px-2.5 py-0.5 rounded-full">
                      Photo {idx + 2}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            // Fewer than 5 images: single hero banner or 2-column layout
            <div className="relative w-full h-[400px] sm:h-[500px]">
              <img
                src={mainImage.url}
                alt={listing.title || listing.address}
                className="w-full h-full object-cover cursor-pointer"
                onClick={() => setLightboxOpen(true)}
                onError={(e) => {
                  e.currentTarget.src = '/placeholder.svg';
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-inverse-surface/60 via-transparent to-transparent pointer-events-none" />

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentImgIndex((prev) =>
                        prev === 0 ? images.length - 1 : prev - 1
                      )
                    }
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-surface-container-lowest/80 hover:bg-surface-container-lowest text-on-surface flex items-center justify-center shadow-md backdrop-blur-md transition-all"
                  >
                    <span className="material-symbols-outlined text-[22px]">chevron_left</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentImgIndex((prev) =>
                        prev === images.length - 1 ? 0 : prev + 1
                      )
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-surface-container-lowest/80 hover:bg-surface-container-lowest text-on-surface flex items-center justify-center shadow-md backdrop-blur-md transition-all"
                  >
                    <span className="material-symbols-outlined text-[22px]">chevron_right</span>
                  </button>
                </>
              )}
            </div>
          )}

          {/* Gallery Floating Pill Button */}
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            className="absolute bottom-6 right-6 inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-surface-container-lowest/95 hover:bg-surface-container-lowest text-on-surface backdrop-blur-md font-label-md text-label-md shadow-lg hover:shadow-xl transition-all hover:scale-105 active:scale-95 cursor-pointer z-10"
          >
            <span className="material-symbols-outlined text-[18px] text-primary">
              grid_view
            </span>
            <span>
              View all {images.length} Photo{images.length === 1 ? '' : 's'}
            </span>
          </button>
        </div>

        {/* Two-Column Primary Layout: Details on Left, Direct Contact on Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* LEFT CONTENT (8 cols) */}
          <div className="lg:col-span-8 flex flex-col gap-10 min-w-0">
            {/* Header & Primary Status / Pricing Information */}
            <div className="bg-surface-container-lowest rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col gap-6 border border-surface-variant/40">
              {/* Badges & Status Row */}
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className={`px-3.5 py-1 rounded-full font-label-caps text-label-caps uppercase tracking-wider font-bold ${
                    listing.type === 'rent'
                      ? 'bg-secondary-container text-on-secondary-container'
                      : 'bg-primary text-on-primary'
                  }`}
                >
                  {listing.type === 'rent' ? 'FOR RENT' : 'FOR SALE'}
                </span>

                {listing.property_type && (
                  <span className="px-3.5 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-caps text-label-caps font-semibold">
                    {listing.property_type}
                  </span>
                )}

                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container text-on-surface-variant font-label-caps text-label-caps">
                  <span className="w-2 h-2 rounded-full bg-tertiary-container animate-pulse"></span>
                  Active on Market • {timeAgo(listing.created_at)}
                </span>
              </div>

              {/* Price & Financial Estimates */}
              <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-3">
                <div>
                  <span className="font-display-hero text-display-hero font-extrabold text-on-surface tracking-tight leading-none">
                    {formatPrice(listing.price, listing.type)}
                  </span>
                </div>

                {emiValue > 0 && (
                  <div className="flex items-center gap-1.5 text-on-surface-variant font-body-md text-body-md bg-surface-container-low px-4 py-2 rounded-xl">
                    <span className="material-symbols-outlined text-[18px] text-primary">
                      calculate
                    </span>
                    <span>
                      Est. mortgage{' '}
                      <strong className="text-on-surface font-semibold">
                        {formatEMI(listing.price)}
                      </strong>{' '}
                      with 20% down
                    </span>
                  </div>
                )}
              </div>

              {/* Full Title & Address */}
              <div className="flex flex-col gap-1">
                <h1 className="font-headline-xl text-headline-xl text-on-surface font-bold tracking-tight">
                  {listing.title || listing.address}
                </h1>
                <p className="font-body-lg text-body-lg text-on-surface-variant flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-primary text-[20px]">
                    location_on
                  </span>
                  <span>{listing.address}</span>
                </p>
              </div>

              {/* Fast Highlight Specs Row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <div className="flex items-center gap-3 p-3.5 rounded-xl bg-surface-container-low">
                  <span className="material-symbols-outlined text-primary text-[26px]">
                    bed
                  </span>
                  <div>
                    <p className="font-headline-sm text-headline-sm font-bold text-on-surface">
                      {listing.bedroom || 0}
                    </p>
                    <p className="font-label-caps text-label-caps uppercase text-on-surface-variant">
                      Beds
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3.5 rounded-xl bg-surface-container-low">
                  <span className="material-symbols-outlined text-primary text-[26px]">
                    bathtub
                  </span>
                  <div>
                    <p className="font-headline-sm text-headline-sm font-bold text-on-surface">
                      {listing.bathroom || 0}
                    </p>
                    <p className="font-label-caps text-label-caps uppercase text-on-surface-variant">
                      Baths
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3.5 rounded-xl bg-surface-container-low">
                  <span className="material-symbols-outlined text-primary text-[26px]">
                    square_foot
                  </span>
                  <div>
                    <p className="font-headline-sm text-headline-sm font-bold text-on-surface truncate">
                      {listing.area ? formatArea(listing.area) : '—'}
                    </p>
                    <p className="font-label-caps text-label-caps uppercase text-on-surface-variant">
                      Living Area
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3.5 rounded-xl bg-surface-container-low">
                  <span className="material-symbols-outlined text-primary text-[26px]">
                    {listing.lot_size ? 'landscape' : 'directions_car'}
                  </span>
                  <div>
                    <p className="font-headline-sm text-headline-sm font-bold text-on-surface truncate">
                      {listing.lot_size
                        ? formatArea(listing.lot_size)
                        : listing.parking
                        ? `${listing.parking} Spots`
                        : '—'}
                    </p>
                    <p className="font-label-caps text-label-caps uppercase text-on-surface-variant">
                      {listing.lot_size ? 'Lot Size' : 'Parking'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Key Property Facts Grid */}
            {keyFacts.length > 0 && (
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-headline-lg text-headline-lg font-bold text-on-surface tracking-tight">
                    Key Property Facts
                  </h2>
                  <span className="font-label-caps text-label-caps uppercase tracking-wider text-outline">
                    Owner Provided Specs
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                  {keyFacts.map((fact, i) => (
                    <div
                      key={i}
                      className="flex flex-col gap-2 p-4 rounded-xl bg-surface-container-lowest shadow-sm hover:shadow-md transition-shadow border border-surface-variant/40"
                    >
                      <div className="w-9 h-9 rounded-lg bg-secondary-fixed flex items-center justify-center text-primary">
                        <span className="material-symbols-outlined text-[20px]">
                          {fact.icon}
                        </span>
                      </div>
                      <div>
                        <p className="font-label-caps text-label-caps uppercase text-on-surface-variant">
                          {fact.label}
                        </p>
                        <p className="font-label-md text-label-md font-bold text-on-surface mt-0.5 truncate">
                          {fact.value}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Property Description & Features Section */}
            <div className="bg-surface-container-lowest rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col gap-6 border border-surface-variant/40">
              <div>
                <h2 className="font-headline-lg text-headline-lg font-bold text-on-surface tracking-tight mb-3">
                  About This Property
                </h2>
                <div className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed whitespace-pre-line">
                  {listing.description ||
                    'Welcome to this beautiful property listing. Contact the owner directly for further details and to schedule a viewing.'}
                </div>
              </div>

              {/* Tag Cloud of Amenities */}
              {amenitiesList.length > 0 && (
                <div className="pt-4 flex flex-col gap-3 border-t border-surface-variant">
                  <h3 className="font-label-caps text-label-caps uppercase tracking-wider text-outline">
                    Featured Amenities &amp; Highlights
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {amenitiesList.map((amenity, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-surface-container text-on-surface font-label-md text-label-md"
                      >
                        <span className="material-symbols-outlined text-[16px] text-primary">
                          check_circle
                        </span>
                        {amenity}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Location Section */}
            <div className="bg-surface-container-lowest rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col gap-3 border border-surface-variant/40">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-secondary-fixed text-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[22px]">
                    location_on
                  </span>
                </div>
                <div>
                  <h2 className="font-headline-lg text-headline-lg font-bold text-on-surface tracking-tight">
                    Location &amp; Neighborhood
                  </h2>
                  <p className="font-body-md text-body-md text-on-surface-variant mt-1">
                    {listing.address}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Sticky "Contact Listing Owner Directly" Card (4 cols) */}
          <div className="lg:col-span-4 sticky top-24">
            <div className="bg-surface-container-lowest rounded-2xl sm:rounded-3xl p-6 sm:p-7 shadow-xl flex flex-col gap-6 border border-surface-variant/40">
              {/* Card Header & Direct Verified Owner Badge */}
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-caps text-label-caps font-bold">
                    <span className="material-symbols-outlined text-[14px]">
                      verified
                    </span>
                    Direct From Owner
                  </span>
                  <span className="font-label-caps text-label-caps uppercase text-outline">
                    {listing.owner_role === 'seller' ? 'Seller Account' : 'Private Owner'}
                  </span>
                </div>

                {/* Owner Profile Card Row */}
                <div className="flex items-center gap-3.5 pt-1">
                  <div className="relative shrink-0">
                    <Avatar
                      name={listing.owner_name || 'Owner'}
                      src={listing.owner_profile_image}
                      size="lg"
                    />
                    <span className="absolute bottom-0 right-0 w-4 h-4 bg-tertiary-container rounded-full ring-2 ring-surface-container-lowest flex items-center justify-center text-[10px] text-white">
                      ✓
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-headline-sm text-headline-sm font-bold text-on-surface truncate">
                      {listing.owner_name || 'Property Owner'}
                    </h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant truncate">
                      {listing.owner_city ? `${listing.owner_city} • ` : ''}Active now
                    </p>
                    <div className="flex items-center gap-2 mt-0.5 text-primary font-label-caps text-label-caps font-semibold">
                      <span>Verified Contact ✓</span>
                      <span className="text-outline-variant">•</span>
                      <span>Listed {timeAgo(listing.created_at)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Owner Action / Self-Notice */}
              {isOwner ? (
                <div className="p-4 rounded-xl bg-surface-container-low text-center space-y-3">
                  <p className="font-label-md text-label-md text-on-surface font-semibold">
                    You are the owner of this listing
                  </p>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    You can manage inquiries, edit property details, or upload new photos from your dashboard.
                  </p>
                  <Link
                    to={`/edit-listing/${listing.id}`}
                    className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-primary text-on-primary font-label-md text-label-md hover:bg-secondary transition-all shadow-sm"
                  >
                    <span className="material-symbols-outlined text-lg">edit</span>
                    <span>Edit Listing</span>
                  </Link>
                </div>
              ) : authLoading ? (
                <div className="p-6 flex items-center justify-center">
                  <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                </div>
              ) : !user ? (
                /* Sign-in Required Gate */
                <div className="p-5 rounded-2xl bg-surface-container-low text-center flex flex-col items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-primary-fixed text-primary flex items-center justify-center">
                    <span className="material-symbols-outlined text-[26px]">lock</span>
                  </div>
                  <div className="space-y-1">
                    <p className="font-headline-sm text-headline-sm font-bold text-on-surface">
                      Sign in to contact owner
                    </p>
                    <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                      Log in with your account to email{' '}
                      <strong>{listing.owner_name || 'the property owner'}</strong> directly. Your name and email are attached automatically.
                    </p>
                  </div>
                  <Link
                    to="/sign-in"
                    state={{ from: location }}
                    className="inline-flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl bg-primary text-on-primary font-label-md text-label-md hover:bg-secondary transition-all shadow-md"
                  >
                    <span className="material-symbols-outlined text-[20px]">login</span>
                    <span>Sign In to Send Message</span>
                  </Link>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    Don&apos;t have an account?{' '}
                    <Link to="/sign-up" className="text-primary font-semibold hover:underline">
                      Create one
                    </Link>
                  </p>
                </div>
              ) : inquirySuccess ? (
                /* Success Notification Box */
                <div className="p-5 rounded-2xl bg-primary-fixed text-on-primary-fixed flex flex-col gap-3">
                  <div className="flex items-center gap-2 font-headline-sm text-headline-sm font-bold">
                    <span className="material-symbols-outlined text-primary text-[28px]">
                      check_circle
                    </span>
                    <span>Inquiry Sent!</span>
                  </div>
                  <p className="font-body-md text-body-md leading-relaxed">
                    Your message and contact details have been delivered to{' '}
                    <strong>{listing.owner_name || 'the owner'}</strong>. They will reply to your email shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => setInquirySuccess(false)}
                    className="mt-2 text-primary font-label-md text-label-md underline hover:text-on-primary-fixed text-left cursor-pointer"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                /* Contact Form */
                <form
                  className="flex flex-col gap-4"
                  onSubmit={handleInquirySubmit}
                >
                  {inquiryError && (
                    <div className="p-3 rounded-xl bg-error-container text-on-error-container text-body-sm">
                      {inquiryError}
                    </div>
                  )}

                  {/* Full Name (locked to logged-in account) */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <label
                        className="font-label-caps text-label-caps uppercase text-on-surface-variant font-bold"
                        htmlFor="buyerName"
                      >
                        Your Full Name
                      </label>
                      <span className="inline-flex items-center gap-1 font-label-caps text-label-caps text-outline">
                        <span className="material-symbols-outlined text-[13px]">lock</span>
                        Locked
                      </span>
                    </div>
                    <div className="relative">
                      <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-outline text-[18px]">
                        person
                      </span>
                      <input
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-container text-on-surface-variant font-body-md text-body-md border border-surface-variant cursor-not-allowed focus:outline-none"
                        id="buyerName"
                        name="buyerName"
                        readOnly
                        disabled
                        type="text"
                        value={user?.full_name || user?.name || formData.name}
                      />
                    </div>
                  </div>

                  {/* Phone Number */}
                  <div className="flex flex-col gap-1.5">
                    <label
                      className="font-label-caps text-label-caps uppercase text-on-surface-variant font-bold"
                      htmlFor="buyerPhone"
                    >
                      Phone Number (Optional)
                    </label>
                    <div className="relative">
                      <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-outline text-[18px]">
                        phone
                      </span>
                      <input
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-container-low text-on-surface font-body-md text-body-md placeholder:text-outline-variant focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary transition-all border border-transparent focus:border-primary"
                        id="buyerPhone"
                        name="buyerPhone"
                        placeholder="+91 98765 43210"
                        type="tel"
                        value={formData.phone}
                        onChange={(e) =>
                          setFormData({ ...formData, phone: e.target.value })
                        }
                      />
                    </div>
                  </div>

                  {/* Email Address (locked to logged-in account) */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <label
                        className="font-label-caps text-label-caps uppercase text-on-surface-variant font-bold"
                        htmlFor="buyerEmail"
                      >
                        Email Address
                      </label>
                      <span className="inline-flex items-center gap-1 font-label-caps text-label-caps text-outline">
                        <span className="material-symbols-outlined text-[13px]">lock</span>
                        Locked
                      </span>
                    </div>
                    <div className="relative">
                      <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-outline text-[18px]">
                        mail
                      </span>
                      <input
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-container text-on-surface-variant font-body-md text-body-md border border-surface-variant cursor-not-allowed focus:outline-none"
                        id="buyerEmail"
                        name="buyerEmail"
                        readOnly
                        disabled
                        type="email"
                        value={user?.email || formData.email}
                      />
                    </div>
                  </div>

                  {/* Personal Message */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <label
                        className="font-label-caps text-label-caps uppercase text-on-surface-variant font-bold"
                        htmlFor="buyerMessage"
                      >
                        Personal Message
                      </label>
                      <span className="font-label-caps text-label-caps text-outline">
                        Min. 10 chars
                      </span>
                    </div>
                    <textarea
                      className="w-full p-3.5 rounded-xl bg-surface-container-low text-on-surface font-body-md text-body-md focus:outline-none focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary transition-all resize-none leading-relaxed border border-transparent focus:border-primary"
                      id="buyerMessage"
                      name="buyerMessage"
                      required
                      rows={3}
                      value={formData.message}
                      onChange={(e) =>
                        setFormData({ ...formData, message: e.target.value })
                      }
                    />
                  </div>

                  {/* Quick Tour Date Selector Chips */}
                  <div className="flex flex-col gap-1.5">
                    <span className="font-label-caps text-label-caps uppercase text-on-surface-variant font-bold">
                      Preferred Tour Window
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      {TOUR_WINDOWS.map((window) => {
                        const isSelected = formData.tour_window === window;
                        return (
                          <button
                            key={window}
                            type="button"
                            onClick={() =>
                              setFormData({ ...formData, tour_window: window })
                            }
                            className={`px-2.5 py-1.5 rounded-lg font-label-sm text-label-sm transition-colors text-center cursor-pointer ${
                              isSelected
                                ? 'bg-primary text-on-primary font-semibold shadow-xs'
                                : 'bg-surface-container text-on-surface hover:bg-secondary-fixed'
                            }`}
                          >
                            {window}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Submit Button */}
                  <button
                    className="w-full mt-2 py-3.5 px-6 rounded-xl bg-primary text-on-primary hover:bg-secondary transition-all shadow-md hover:shadow-lg font-label-md text-label-md flex items-center justify-center gap-2 group active:scale-[0.98] disabled:opacity-50 cursor-pointer"
                    disabled={submittingInquiry}
                    type="submit"
                  >
                    {submittingInquiry ? (
                      <>
                        <div className="w-4 h-4 border-2 border-on-primary border-t-transparent rounded-full animate-spin" />
                        <span>Sending Inquiry...</span>
                      </>
                    ) : (
                      <>
                        <span className="material-symbols-outlined text-[20px] group-hover:translate-x-0.5 transition-transform">
                          send
                        </span>
                        <span>Send Message to Owner</span>
                      </>
                    )}
                  </button>

                  {/* Direct Contact Guarantee Notice */}
                  <div className="flex items-start gap-2 pt-2 text-on-surface-variant">
                    <span className="material-symbols-outlined text-[16px] text-tertiary shrink-0 mt-0.5">
                      lock
                    </span>
                    <p className="font-body-sm text-body-sm leading-normal">
                      Your message is emailed directly to the property owner with your account email as reply-to. No broker intermediation.
                    </p>
                  </div>
                </form>
              )}

              {/* Quick Micro-Accordion Info */}
              <div className="pt-2 border-t border-surface-variant flex flex-col gap-2">
                <div className="flex items-center justify-between text-on-surface-variant text-body-sm">
                  <span className="flex items-center gap-1 font-label-sm text-label-sm">
                    <span className="material-symbols-outlined text-[16px] text-primary">
                      schedule
                    </span>{' '}
                    Typical response time
                  </span>
                  <span className="font-bold text-on-surface">Under 2 hours</span>
                </div>
                <div className="flex items-center justify-between text-on-surface-variant text-body-sm">
                  <span className="flex items-center gap-1 font-label-sm text-label-sm">
                    <span className="material-symbols-outlined text-[16px] text-primary">
                      fact_check
                    </span>{' '}
                    Direct Inquiry
                  </span>
                  <span className="font-bold text-on-surface">Owner Direct</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Full Photo Lightbox Modal */}
      {lightboxOpen && (
        <Modal
          open={lightboxOpen}
          onClose={() => setLightboxOpen(false)}
          title={`Photos (${currentImgIndex + 1} of ${images.length})`}
        >
          <div className="flex flex-col gap-4">
            <div className="relative w-full h-80 sm:h-[450px] bg-inverse-surface rounded-2xl overflow-hidden flex items-center justify-center">
              <img
                src={images[currentImgIndex]?.url}
                alt={`Photo ${currentImgIndex + 1}`}
                className="max-h-full max-w-full object-contain"
                onError={(e) => {
                  e.currentTarget.src = '/placeholder.svg';
                }}
              />

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentImgIndex((prev) =>
                        prev === 0 ? images.length - 1 : prev - 1
                      )
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-inverse-surface/80 text-surface flex items-center justify-center hover:bg-inverse-surface transition-all cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-2xl">
                      chevron_left
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentImgIndex((prev) =>
                        prev === images.length - 1 ? 0 : prev + 1
                      )
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-inverse-surface/80 text-surface flex items-center justify-center hover:bg-inverse-surface transition-all cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-2xl">
                      chevron_right
                    </span>
                  </button>
                </>
              )}
            </div>

            {/* Thumbnail row */}
            {images.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-2">
                {images.map((img, i) => (
                  <button
                    key={img.id || i}
                    type="button"
                    onClick={() => setCurrentImgIndex(i)}
                    className={`relative w-16 h-16 rounded-xl overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                      i === currentImgIndex
                        ? 'border-primary ring-2 ring-primary/40'
                        : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img.url}
                      alt={`Thumb ${i + 1}`}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.src = '/placeholder.svg';
                      }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}