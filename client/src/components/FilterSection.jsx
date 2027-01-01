import React from 'react';
import { BedDouble, Bath, Car, Home } from 'lucide-react';

export default function FilterSection({
  bedCount,
  setBedCount,
  bathCount,
  setBathCount,
  parkingCount,
  setParkingCount,
  homeType,
  setHomeType,
}) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-4">
      {/* Bed Filter */}
      <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-2 shadow-xs">
        <BedDouble className="w-4 h-4 text-primary shrink-0" />
        <select
          value={bedCount}
          onChange={(e) => setBedCount(Number(e.target.value))}
          className="w-full text-xs font-medium text-gray-700 bg-transparent focus:outline-none cursor-pointer"
        >
          <option value={0}>All Beds</option>
          <option value={1}>1+ Bed</option>
          <option value={2}>2+ Beds</option>
          <option value={3}>3+ Beds</option>
          <option value={4}>4+ Beds</option>
          <option value={5}>5+ Beds</option>
        </select>
      </div>

      {/* Bath Filter */}
      <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-2 shadow-xs">
        <Bath className="w-4 h-4 text-primary shrink-0" />
        <select
          value={bathCount}
          onChange={(e) => setBathCount(Number(e.target.value))}
          className="w-full text-xs font-medium text-gray-700 bg-transparent focus:outline-none cursor-pointer"
        >
          <option value={0}>All Baths</option>
          <option value={1}>1+ Bath</option>
          <option value={2}>2+ Baths</option>
          <option value={3}>3+ Baths</option>
          <option value={4}>4+ Baths</option>
          <option value={5}>5+ Baths</option>
        </select>
      </div>

      {/* Parking Filter */}
      <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-2 shadow-xs">
        <Car className="w-4 h-4 text-primary shrink-0" />
        <select
          value={parkingCount}
          onChange={(e) => setParkingCount(Number(e.target.value))}
          className="w-full text-xs font-medium text-gray-700 bg-transparent focus:outline-none cursor-pointer"
        >
          <option value={0}>All Parking</option>
          <option value={1}>1+ Spot</option>
          <option value={2}>2+ Spots</option>
          <option value={3}>3+ Spots</option>
        </select>
      </div>

      {/* Home Type Filter */}
      <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-2 shadow-xs">
        <Home className="w-4 h-4 text-primary shrink-0" />
        <select
          value={homeType}
          onChange={(e) => setHomeType(e.target.value)}
          className="w-full text-xs font-medium text-gray-700 bg-transparent focus:outline-none cursor-pointer"
        >
          <option value="All">All Types</option>
          <option value="Single Family House">Single Family</option>
          <option value="Town House">Townhouse</option>
          <option value="Condo">Condo</option>
        </select>
      </div>
    </div>
  );
}
