import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

const HOME_TYPES = [
  'Apartment',
  'Villa',
  'Independent House',
  'Plot',
  'Commercial',
];

const SORT_OPTIONS = [
  { key: 'newest', label: 'SORT: NEWEST FIRST' },
  { key: 'price_asc', label: 'SORT: PRICE LOW TO HIGH' },
  { key: 'price_desc', label: 'SORT: PRICE HIGH TO LOW' },
];

function FilterPopover({ buttonContent, isActive = false, children, panelClassName = '' }) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className={`px-4 py-2 rounded-full font-label-sm text-label-sm flex items-center gap-1.5 transition-colors cursor-pointer ${
          isActive
            ? 'bg-secondary-fixed text-on-secondary-fixed'
            : 'bg-surface-container-low hover:bg-surface-container text-on-surface'
        }`}
      >
        {buttonContent}
        <span className="material-symbols-outlined text-sm">
          {isOpen ? 'expand_less' : 'expand_more'}
        </span>
      </button>

      {isOpen && (
        <div
          className={`absolute left-0 top-full z-50 mt-1 bg-surface-container-lowest rounded-xl shadow-xl border border-surface-variant p-2 min-w-[180px] ${panelClassName}`.trim()}
        >
          {typeof children === 'function' ? children(() => setIsOpen(false)) : children}
        </div>
      )}
    </div>
  );
}

export default function FilterBar({
  type = 'sale',
  filters = {},
  onFilterChange,
  onSearch,
  onSort,
  onReset,
  totalCount = 0,
  shownCount = 0,
  showFilters = true,
}) {
  const navigate = useNavigate();
  const [searchInput, setSearchInput] = useState(filters.search || '');
  const [showFiltersRow, setShowFiltersRow] = useState(true);
  const [minPriceDraft, setMinPriceDraft] = useState(filters.minPrice ?? '');
  const [maxPriceDraft, setMaxPriceDraft] = useState(filters.maxPrice ?? '');

  const isRent = type === 'rent';
  const beds = Number(filters.beds) || 0;
  const baths = Number(filters.baths) || 0;
  const parking = Number(filters.parking) || 0;
  const selectedTypes = Array.isArray(filters.homeType) ? filters.homeType : [];
  const currentSort = filters.sort || 'newest';

  const currentSortObj =
    SORT_OPTIONS.find((s) => s.key === currentSort) || SORT_OPTIONS[0];

  const handleSortCycle = () => {
    const idx = SORT_OPTIONS.findIndex((s) => s.key === currentSort);
    const next = SORT_OPTIONS[(idx + 1) % SORT_OPTIONS.length];
    onSort?.(next.key);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    onSearch?.(searchInput.trim());
  };

  const handleToggleHomeType = (option) => {
    if (option === 'All') {
      onFilterChange?.({ homeType: [] });
      return;
    }
    const exists = selectedTypes.includes(option);
    const next = exists
      ? selectedTypes.filter((item) => item !== option)
      : [...selectedTypes, option];
    onFilterChange?.({ homeType: next });
  };

  const hasPriceFilter = Boolean(filters.minPrice || filters.maxPrice);
  const activeFilterCount =
    (beds > 0 ? 1 : 0) +
    (baths > 0 ? 1 : 0) +
    (parking > 0 ? 1 : 0) +
    (selectedTypes.length > 0 ? 1 : 0) +
    (hasPriceFilter ? 1 : 0) +
    (filters.petsAllowed ? 1 : 0) +
    (filters.furnished ? 1 : 0) +
    (filters.search ? 1 : 0);

  const priceRangeLabel = (() => {
    if (filters.minPrice && filters.maxPrice) {
      return `₹${Number(filters.minPrice).toLocaleString('en-IN')} - ₹${Number(
        filters.maxPrice
      ).toLocaleString('en-IN')}`;
    }
    if (filters.minPrice) {
      return `Min ₹${Number(filters.minPrice).toLocaleString('en-IN')}`;
    }
    if (filters.maxPrice) {
      return `Max ₹${Number(filters.maxPrice).toLocaleString('en-IN')}`;
    }
    return 'Price Range';
  })();

  const homeTypeSummary =
    selectedTypes.length === 0
      ? 'All'
      : selectedTypes.length <= 2
        ? selectedTypes.join(', ')
        : `${selectedTypes.length} Selected`;

  return (
    <div className="sticky top-20 z-30 bg-surface-container-lowest/95 backdrop-blur-md rounded-2xl p-4 md:p-5 shadow-md flex flex-col gap-4">
      {/* Row 1: Buy / Rent Segmented Toggle */}
      <div className="flex items-center gap-2 pb-2 border-b border-surface-container-high">
        <div className="inline-flex p-1 bg-surface-container-low rounded-xl">
          <button
            type="button"
            onClick={() => navigate('/')}
            className={`px-5 py-2 font-label-md text-label-md rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
              !isRent
                ? 'bg-primary text-on-primary shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-base">shopping_bag</span>
            <span>Buy</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/rent')}
            className={`px-5 py-2 font-label-md text-label-md rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
              isRent
                ? 'bg-primary text-on-primary shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-base">key</span>
            <span>Rent</span>
          </button>
        </div>
        <span className="text-outline text-body-sm hidden sm:inline ml-2">
          Find properties available for sale or lease
        </span>
      </div>

      {/* Row 2: Location Search Input + Search + Filters */}
      <form
        onSubmit={handleSearchSubmit}
        className="flex flex-col lg:flex-row items-center gap-3"
      >
        <div className="relative flex-1 w-full">
          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline">
            location_on
          </span>
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by city, neighborhood, or address"
            className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-surface-container-low text-on-surface font-body-md text-body-md placeholder:text-outline focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary focus:outline-none transition-all"
          />
        </div>
        <div className="flex items-center gap-3 w-full lg:w-auto">
          <button
            type="submit"
            className="w-full lg:w-auto px-8 py-3.5 bg-primary hover:bg-secondary-container text-on-primary font-label-md text-label-md rounded-xl shadow-sm transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer"
          >
            <span className="material-symbols-outlined text-lg">search</span>
            <span>Search</span>
          </button>
          {showFilters && (
            <button
              type="button"
              onClick={() => setShowFiltersRow((prev) => !prev)}
              className="px-4 py-3.5 bg-surface-container-low hover:bg-surface-container text-on-surface rounded-xl font-label-md text-label-md flex items-center gap-2 transition-colors cursor-pointer shrink-0"
            >
              <span className="material-symbols-outlined text-lg">tune</span>
              <span className="hidden sm:inline">Filters</span>
              {activeFilterCount > 0 && (
                <span className="w-5 h-5 rounded-full bg-primary text-on-primary text-[11px] font-bold flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>
          )}
        </div>
      </form>

      {/* Row 3: Filter Pills + Result Count + Sort Badge */}
      {showFilters && showFiltersRow && (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            {/* Beds Pill */}
            <FilterPopover
              isActive={beds > 0}
              buttonContent={
                <>
                  <span className="material-symbols-outlined text-base">bed</span>
                  <span>
                    Beds: <strong>{beds > 0 ? `${beds}+` : 'Any'}</strong>
                  </span>
                </>
              }
            >
              {(close) => (
                <div className="flex flex-col gap-1">
                  {[
                    { value: 0, label: 'Any' },
                    { value: 1, label: '1+' },
                    { value: 2, label: '2+' },
                    { value: 3, label: '3+' },
                    { value: 4, label: '4+' },
                    { value: 5, label: '5+' },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        onFilterChange?.({ beds: opt.value });
                        close();
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg font-label-sm text-label-sm transition-colors cursor-pointer ${
                        beds === opt.value
                          ? 'bg-primary text-on-primary'
                          : 'text-on-surface hover:bg-surface-container-low'
                      }`}
                    >
                      {opt.value === 0 ? 'Any Beds' : `${opt.label} Beds`}
                    </button>
                  ))}
                </div>
              )}
            </FilterPopover>

            {/* Baths Pill */}
            <FilterPopover
              isActive={baths > 0}
              buttonContent={
                <>
                  <span className="material-symbols-outlined text-base">bathtub</span>
                  <span>
                    Baths: <strong>{baths > 0 ? `${baths}+` : 'Any'}</strong>
                  </span>
                </>
              }
            >
              {(close) => (
                <div className="flex flex-col gap-1">
                  {[
                    { value: 0, label: 'Any' },
                    { value: 1, label: '1+' },
                    { value: 2, label: '2+' },
                    { value: 3, label: '3+' },
                    { value: 4, label: '4+' },
                    { value: 5, label: '5+' },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        onFilterChange?.({ baths: opt.value });
                        close();
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg font-label-sm text-label-sm transition-colors cursor-pointer ${
                        baths === opt.value
                          ? 'bg-primary text-on-primary'
                          : 'text-on-surface hover:bg-surface-container-low'
                      }`}
                    >
                      {opt.value === 0 ? 'Any Baths' : `${opt.label} Baths`}
                    </button>
                  ))}
                </div>
              )}
            </FilterPopover>

            {/* Parking Pill */}
            <FilterPopover
              isActive={parking > 0}
              buttonContent={
                <>
                  <span className="material-symbols-outlined text-base">garage</span>
                  <span>
                    Parking: <strong>{parking > 0 ? `${parking}+` : 'Any'}</strong>
                  </span>
                </>
              }
            >
              {(close) => (
                <div className="flex flex-col gap-1">
                  {[
                    { value: 0, label: 'Any' },
                    { value: 1, label: '1+' },
                    { value: 2, label: '2+' },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => {
                        onFilterChange?.({ parking: opt.value });
                        close();
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg font-label-sm text-label-sm transition-colors cursor-pointer ${
                        parking === opt.value
                          ? 'bg-primary text-on-primary'
                          : 'text-on-surface hover:bg-surface-container-low'
                      }`}
                    >
                      {opt.value === 0 ? 'Any Parking' : `${opt.label} Spots`}
                    </button>
                  ))}
                </div>
              )}
            </FilterPopover>

            {/* Sale: Home Type Multi-Select Pill */}
            {!isRent && (
              <FilterPopover
                isActive={selectedTypes.length > 0}
                panelClassName="min-w-[220px]"
                buttonContent={
                  <>
                    <span className="material-symbols-outlined text-base">
                      apartment
                    </span>
                    <span>
                      Type: <strong>{homeTypeSummary}</strong>
                    </span>
                  </>
                }
              >
                <div className="flex flex-col gap-1">
                  <button
                    type="button"
                    onClick={() => handleToggleHomeType('All')}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg font-label-sm text-label-sm transition-colors cursor-pointer ${
                      selectedTypes.length === 0
                        ? 'bg-primary text-on-primary'
                        : 'text-on-surface hover:bg-surface-container-low'
                    }`}
                  >
                    <span>All Property Types</span>
                    {selectedTypes.length === 0 && (
                      <span className="material-symbols-outlined text-base">check</span>
                    )}
                  </button>
                  {HOME_TYPES.map((option) => {
                    const checked = selectedTypes.includes(option);
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => handleToggleHomeType(option)}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-lg font-label-sm text-label-sm transition-colors cursor-pointer ${
                          checked
                            ? 'bg-primary-fixed text-on-primary-fixed'
                            : 'text-on-surface hover:bg-surface-container-low'
                        }`}
                      >
                        <span>{option}</span>
                        {checked && (
                          <span className="material-symbols-outlined text-base text-primary">
                            check
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </FilterPopover>
            )}

            {/* Rent: Price Range Popover + Pets Allowed + Furnished */}
            {isRent && (
              <>
                <FilterPopover
                  isActive={hasPriceFilter}
                  panelClassName="min-w-[260px] p-3"
                  buttonContent={
                    <>
                      <span className="material-symbols-outlined text-base">
                        payments
                      </span>
                      <span>
                        <strong>{priceRangeLabel}</strong>
                      </span>
                    </>
                  }
                >
                  {(close) => (
                    <div className="flex flex-col gap-3">
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block font-label-caps text-label-caps text-outline uppercase mb-1">
                            Min
                          </label>
                          <div className="relative">
                            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-outline text-sm">
                              ₹
                            </span>
                            <input
                              type="number"
                              min="0"
                              placeholder="0"
                              value={minPriceDraft}
                              onChange={(e) => setMinPriceDraft(e.target.value)}
                              className="w-full pl-6 pr-2 py-2 rounded-lg bg-surface-container-low text-on-surface font-body-sm text-body-sm focus:outline-none focus:ring-2 focus:ring-primary"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block font-label-caps text-label-caps text-outline uppercase mb-1">
                            Max
                          </label>
                          <div className="relative">
                            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-outline text-sm">
                              ₹
                            </span>
                            <input
                              type="number"
                              min="0"
                              placeholder="Any"
                              value={maxPriceDraft}
                              onChange={(e) => setMaxPriceDraft(e.target.value)}
                              className="w-full pl-6 pr-2 py-2 rounded-lg bg-surface-container-low text-on-surface font-body-sm text-body-sm focus:outline-none focus:ring-2 focus:ring-primary"
                            />
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setMinPriceDraft('');
                            setMaxPriceDraft('');
                            onFilterChange?.({ minPrice: '', maxPrice: '' });
                            close();
                          }}
                          className="px-3 py-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container-low font-label-sm text-label-sm cursor-pointer"
                        >
                          Clear
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onFilterChange?.({
                              minPrice: minPriceDraft,
                              maxPrice: maxPriceDraft,
                            });
                            close();
                          }}
                          className="px-4 py-1.5 rounded-lg bg-primary text-on-primary hover:bg-secondary-container font-label-sm text-label-sm cursor-pointer"
                        >
                          Apply
                        </button>
                      </div>
                    </div>
                  )}
                </FilterPopover>

                <button
                  type="button"
                  onClick={() =>
                    onFilterChange?.({ petsAllowed: !filters.petsAllowed })
                  }
                  className={`px-4 py-2 rounded-full font-label-sm text-label-sm flex items-center gap-1.5 transition-colors cursor-pointer ${
                    filters.petsAllowed
                      ? 'bg-secondary-fixed text-on-secondary-fixed'
                      : 'bg-surface-container-low hover:bg-surface-container text-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-base">pets</span>
                  <span>Pets Allowed</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onFilterChange?.({ furnished: !filters.furnished })
                  }
                  className={`px-4 py-2 rounded-full font-label-sm text-label-sm flex items-center gap-1.5 transition-colors cursor-pointer ${
                    filters.furnished
                      ? 'bg-secondary-fixed text-on-secondary-fixed'
                      : 'bg-surface-container-low hover:bg-surface-container text-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-base">chair</span>
                  <span>Furnished</span>
                </button>
              </>
            )}

            {activeFilterCount > 0 && onReset && (
              <button
                type="button"
                onClick={onReset}
                className="px-3 py-2 text-primary hover:underline font-label-sm text-label-sm cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>

          {/* Right: Result Count + Sort Pill */}
          <div className="flex items-center gap-3 ml-auto">
            <span className="font-body-sm text-body-sm text-outline">
              Showing {shownCount} of {totalCount} Properties
            </span>
            <button
              type="button"
              onClick={handleSortCycle}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-primary-fixed text-on-primary-fixed hover:bg-secondary-fixed font-label-caps text-label-caps transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-xs">swap_vert</span>
              <span>{currentSortObj.label}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
