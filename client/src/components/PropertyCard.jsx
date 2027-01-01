import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { StatusBadge } from './ui';
import { formatPrice, pricePerSqft } from '../lib/formatters';

function formatAvailableDate(value) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function PropertyCard({
  listing,
  onFavoriteToggle,
  isFavorited = false,
  variant,
  isHovered = false,
  onMouseEnter,
  onMouseLeave,
}) {
  const navigate = useNavigate();

  if (!listing) return null;

  const effectiveVariant =
    variant || (String(listing.type).toLowerCase() === 'rent' ? 'rent' : 'sale');
  const isRent = effectiveVariant === 'rent';

  const firstImage =
    listing.images && listing.images.length > 0
      ? listing.images[0].url
      : '/placeholder.svg';

  const title =
    (listing.title && listing.title.trim()) ||
    (listing.address ? listing.address.split(',')[0].trim() : 'Property Listing');

  const ppsqft = !isRent ? pricePerSqft(listing.price, listing.area) : null;
  const availableLabel = isRent ? formatAvailableDate(listing.available_from) : null;
  const formattedArea = listing.area
    ? new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(
        Number(listing.area)
      )
    : '—';

  const handleCardClick = () => {
    navigate(`/view-listing/${listing.id}`);
  };

  const handleCardKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      navigate(`/view-listing/${listing.id}`);
    }
  };

  const handleFavoriteClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onFavoriteToggle) {
      onFavoriteToggle(listing.id);
    }
  };

  const handleEmailOwnerClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const ownerEmail = listing.created_by;
    if (ownerEmail && ownerEmail.includes('@')) {
      const subject = encodeURIComponent(`Rental Inquiry: ${title}`);
      const body = encodeURIComponent(
        `Hi${listing.full_name ? ` ${listing.full_name}` : ''},\n\nI am interested in your rental listing at ${listing.address || title}. Could we schedule a tour or discuss availability?\n`
      );
      window.location.href = `mailto:${ownerEmail}?subject=${subject}&body=${body}`;
      return;
    }
    navigate(`/view-listing/${listing.id}#contact-owner`);
  };

  return (
    <article
      role="link"
      tabIndex={0}
      onClick={handleCardClick}
      onKeyDown={handleCardKeyDown}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={`bg-surface-container-lowest rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 flex flex-col group cursor-pointer ${
        isHovered ? 'ring-2 ring-primary shadow-md' : ''
      }`}
    >
      {/* Image Viewport */}
      <div className="relative w-full h-52 bg-surface-container-high overflow-hidden">
        <img
          src={firstImage}
          alt={title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            e.currentTarget.src = '/placeholder.svg';
          }}
        />

        {/* Top-left Badges */}
        <div className="absolute top-3 left-3 flex items-center gap-2">
          <StatusBadge
            status={isRent ? 'for-rent' : 'for-sale'}
            className="shadow-sm"
          />
          {listing.property_type && (
            <span className="px-2.5 py-1 bg-surface-container-lowest/90 backdrop-blur-md text-on-surface font-label-caps text-label-caps rounded-full shadow-sm">
              {listing.property_type}
            </span>
          )}
        </div>

        {/* Top-right Favorite Heart Button */}
        <button
          type="button"
          onClick={handleFavoriteClick}
          aria-label={isFavorited ? 'Remove from favorites' : 'Save to favorites'}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full bg-surface-container-lowest/80 hover:bg-surface-container-lowest backdrop-blur-md flex items-center justify-center transition-colors shadow-sm cursor-pointer ${
            isFavorited ? 'text-error' : 'text-outline hover:text-error'
          }`}
        >
          <span
            className="material-symbols-outlined text-lg"
            style={{ fontVariationSettings: isFavorited ? "'FILL' 1" : "'FILL' 0" }}
          >
            favorite
          </span>
        </button>

        {/* Bottom-left Available Badge for Rent */}
        {isRent && availableLabel && (
          <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-inverse-surface/75 text-inverse-on-surface font-label-caps text-label-caps backdrop-blur-sm flex items-center gap-1">
            <span className="material-symbols-outlined text-xs text-tertiary-fixed-dim">
              event_available
            </span>
            <span>Available {availableLabel}</span>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="p-5 flex flex-col flex-1">
        {/* Price Row */}
        <div className="flex items-baseline justify-between gap-2 mb-1.5">
          <span className="font-headline-md text-headline-md text-primary font-bold">
            {formatPrice(listing.price, isRent ? 'rent' : 'sale')}
          </span>
          {!isRent && ppsqft && (
            <span className="font-body-sm text-body-sm text-outline shrink-0">
              {ppsqft}
            </span>
          )}
        </div>

        {/* Title */}
        <Link
          to={`/view-listing/${listing.id}`}
          onClick={(e) => e.stopPropagation()}
          className="font-headline-sm text-headline-sm text-on-surface mb-1 truncate group-hover:text-primary transition-colors block"
        >
          {title}
        </Link>

        {/* Address */}
        <div className="flex items-center gap-1 text-on-surface-variant font-body-sm text-body-sm mb-4">
          <span className="material-symbols-outlined text-sm text-outline shrink-0">
            location_on
          </span>
          <span className="truncate">{listing.address}</span>
        </div>

        {/* Rent Feature Badges (if applicable) */}
        {isRent && (listing.pets_allowed || listing.furnished) && (
          <div className="flex flex-wrap items-center gap-1.5 mb-3">
            {Boolean(listing.pets_allowed) && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-label-caps text-label-caps uppercase">
                <span className="material-symbols-outlined text-[13px]">pets</span>
                <span>Pets Allowed</span>
              </span>
            )}
            {Boolean(listing.furnished) && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-caps text-label-caps uppercase">
                <span className="material-symbols-outlined text-[13px]">chair</span>
                <span>Furnished</span>
              </span>
            )}
          </div>
        )}

        {/* Spec Grid */}
        <div className="mt-auto pt-4 border-t border-surface-container-high grid grid-cols-3 gap-2 text-center">
          <div className="flex flex-col items-center">
            <span className="font-label-md text-label-md text-on-surface">
              {listing.bedroom ?? 0}
            </span>
            <span className="font-label-caps text-label-caps uppercase text-outline">
              Beds
            </span>
          </div>
          <div className="flex flex-col items-center border-x border-surface-container-high">
            <span className="font-label-md text-label-md text-on-surface">
              {listing.bathroom ?? 0}
            </span>
            <span className="font-label-caps text-label-caps uppercase text-outline">
              Baths
            </span>
          </div>
          <div className="flex flex-col items-center">
            <span className="font-label-md text-label-md text-on-surface">
              {formattedArea}
            </span>
            <span className="font-label-caps text-label-caps uppercase text-outline">
              Sqft
            </span>
          </div>
        </div>

        {/* Rent Email Owner Action */}
        {isRent && (
          <div className="mt-4 pt-3 border-t border-surface-container-high">
            <button
              type="button"
              onClick={handleEmailOwnerClick}
              className="bg-surface-container-low text-primary hover:bg-surface-container rounded-xl px-4 py-2 font-label-md text-label-md w-full flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">mail</span>
              <span>Email Owner</span>
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
