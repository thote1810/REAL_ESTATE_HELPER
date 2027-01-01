import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, BedDouble, Bath, Ruler } from 'lucide-react';

export default function ListingCard({ listing }) {
  // Use first image served from MySQL or fallback
  const firstImage =
    listing.images && listing.images.length > 0
      ? listing.images[0].url
      : '/placeholder.svg';

  const formattedPrice = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(listing.price || 0);

  return (
    <Link
      to={`/view-listing/${listing.id}`}
      className="group block bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md hover:border-primary transition-all duration-200"
    >
      {/* Image container */}
      <div className="relative h-44 w-full bg-slate-100 overflow-hidden">
        <img
          src={firstImage}
          alt={listing.address}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            e.currentTarget.src = '/placeholder.svg';
          }}
        />
        <div className="absolute top-2.5 left-2.5 bg-black/70 backdrop-blur-sm text-white text-[11px] font-semibold px-2.5 py-1 rounded-md uppercase tracking-wider">
          {listing.type === 'rent' ? 'For Rent' : 'For Sale'}
        </div>
        <div className="absolute top-2.5 right-2.5 bg-white/90 backdrop-blur-sm text-gray-800 text-[11px] font-medium px-2 py-0.5 rounded shadow-sm">
          {listing.property_type || 'Residential'}
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="text-xl font-bold text-gray-900 mb-1">
          {formattedPrice}
          {listing.type === 'rent' && <span className="text-sm font-normal text-gray-500"> / mo</span>}
        </div>

        <div className="flex items-center gap-1.5 text-gray-500 text-sm mb-3.5 truncate">
          <MapPin className="w-4 h-4 text-primary shrink-0" />
          <span className="truncate">{listing.address}</span>
        </div>

        {/* Feature chips */}
        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-gray-100">
          <div className="flex items-center justify-center gap-1.5 bg-slate-100 rounded-md p-1.5 text-gray-600 text-xs font-medium">
            <BedDouble className="w-3.5 h-3.5 text-gray-500" />
            <span>{listing.bedroom || 0} Bed</span>
          </div>

          <div className="flex items-center justify-center gap-1.5 bg-slate-100 rounded-md p-1.5 text-gray-600 text-xs font-medium">
            <Bath className="w-3.5 h-3.5 text-gray-500" />
            <span>{listing.bathroom || 0} Bath</span>
          </div>

          <div className="flex items-center justify-center gap-1.5 bg-slate-100 rounded-md p-1.5 text-gray-600 text-xs font-medium">
            <Ruler className="w-3.5 h-3.5 text-gray-500" />
            <span>{listing.area ? `${listing.area} sqft` : 'N/A'}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
