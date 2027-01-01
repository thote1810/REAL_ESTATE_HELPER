import React, { useState } from 'react';
import { Search, MapPin, X } from 'lucide-react';

export default function AddressSearch({ onSearch, defaultValue = '' }) {
  const [searchTerm, setSearchTerm] = useState(defaultValue);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch(searchTerm.trim());
  };

  const handleClear = () => {
    setSearchTerm('');
    onSearch('');
  };

  return (
    <form onSubmit={handleSubmit} className="relative flex items-center w-full">
      <div className="relative w-full flex items-center">
        <MapPin className="absolute left-3.5 w-5 h-5 text-gray-400 pointer-events-none" />
        <input
          type="text"
          placeholder="Search by city, street, or address (e.g. Springfield, Seattle, Wilshire)..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-11 pr-24 py-3 bg-white border border-gray-200 rounded-xl text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent shadow-xs transition-all"
        />
        {searchTerm && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-20 p-1 text-gray-400 hover:text-gray-600 rounded-full"
            aria-label="Clear search"
          >
            <X className="w-4 h-4" />
          </button>
        )}
        <button
          type="submit"
          className="absolute right-2 flex items-center gap-1.5 bg-primary hover:bg-[#6c44df] text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all shadow-xs"
        >
          <Search className="w-3.5 h-3.5" />
          <span>Search</span>
        </button>
      </div>
    </form>
  );
}
