import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import FilterBar from './FilterBar';
import PropertyCard from './PropertyCard';
import Pagination from './Pagination';
import { SkeletonCard, EmptyState } from './ui';

const INITIAL_FILTERS = {
  search: '',
  beds: 0,
  baths: 0,
  parking: 0,
  homeType: [],
  sort: 'newest',
  minPrice: '',
  maxPrice: '',
  petsAllowed: false,
  furnished: false,
};

function ListingGridViewContent({ type = 'sale', onTotalChange, showFilters = true }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [filterBarKey, setFilterBarKey] = useState(0);
  const [favoritedIds, setFavoritedIds] = useState(() => new Set());

  // Fetch favorited listing IDs when user is logged in
  useEffect(() => {
    let cancelled = false;
    async function loadFavoriteIds() {
      if (!user) {
        if (!cancelled) setFavoritedIds(new Set());
        return;
      }
      try {
        const res = await api.get('/favorites/ids');
        if (!cancelled && Array.isArray(res.data)) {
          setFavoritedIds(new Set(res.data));
        }
      } catch (err) {
        console.error('Failed to fetch favorite IDs:', err);
      }
    }
    loadFavoriteIds();
    return () => {
      cancelled = true;
    };
  }, [user]);

  useEffect(() => {
    let cancelled = false;

    async function loadListings() {
      try {
        const params = {
          type,
          page: pagination.page,
          limit: 12,
          sort: filters.sort || 'newest',
        };

        if (filters.search && filters.search.trim().length > 0) {
          params.search = filters.search.trim();
        }
        if (Number(filters.beds) > 0) {
          params.min_bedroom = Number(filters.beds);
        }
        if (Number(filters.baths) > 0) {
          params.min_bathroom = Number(filters.baths);
        }
        if (Number(filters.parking) > 0) {
          params.min_parking = Number(filters.parking);
        }
        if (Array.isArray(filters.homeType) && filters.homeType.length > 0) {
          params.property_type = filters.homeType.join(',');
        }
        if (filters.minPrice !== '' && filters.minPrice !== undefined) {
          params.min_price = filters.minPrice;
        }
        if (filters.maxPrice !== '' && filters.maxPrice !== undefined) {
          params.max_price = filters.maxPrice;
        }
        if (filters.petsAllowed) {
          params.pets_allowed = 'true';
        }
        if (filters.furnished) {
          params.furnished = 'true';
        }

        const res = await api.get('/listings', { params });
        if (cancelled) return;

        const data = res.data;
        if (Array.isArray(data)) {
          setListings(data);
          setPagination((prev) => ({
            ...prev,
            total: data.length,
            totalPages: 1,
          }));
          onTotalChange?.(data.length);
        } else {
          const nextListings = data.listings || [];
          const nextTotal = Number(data.total) || 0;
          const nextTotalPages = Number(data.totalPages) || 1;
          const nextPage = Number(data.page) || pagination.page;

          setListings(nextListings);
          setPagination({
            page: nextPage,
            totalPages: nextTotalPages,
            total: nextTotal,
          });
          onTotalChange?.(nextTotal);
        }
      } catch (err) {
        if (!cancelled) {
          console.error('Failed to fetch listings:', err);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadListings();
    return () => {
      cancelled = true;
    };
  }, [type, pagination.page, filters, onTotalChange]);

  const handleFilterChange = (patch) => {
    setLoading(true);
    setFilters((prev) => ({ ...prev, ...patch }));
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handleSearch = (searchValue) => {
    setLoading(true);
    setFilters((prev) => ({ ...prev, search: searchValue }));
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handleSort = (sortValue) => {
    setLoading(true);
    setFilters((prev) => ({ ...prev, sort: sortValue }));
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handleResetFilters = () => {
    setLoading(true);
    setFilters(INITIAL_FILTERS);
    setPagination((prev) => ({ ...prev, page: 1 }));
    setFilterBarKey((k) => k + 1);
  };

  const handlePageChange = (nextPage) => {
    if (nextPage < 1 || nextPage > pagination.totalPages) return;
    setLoading(true);
    setPagination((prev) => ({ ...prev, page: nextPage }));
    const section = document.getElementById('browse-inventory');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleFavoriteToggle = async (listingId) => {
    if (!user) {
      navigate('/sign-in', { state: { from: location } });
      return;
    }

    const wasFavorited = favoritedIds.has(listingId);

    // Optimistic UI update
    setFavoritedIds((prev) => {
      const next = new Set(prev);
      if (wasFavorited) {
        next.delete(listingId);
      } else {
        next.add(listingId);
      }
      return next;
    });

    try {
      await api.post(`/favorites/${listingId}`);
    } catch (err) {
      console.error('Failed to toggle favorite:', err);
      // Revert optimistic update on failure
      setFavoritedIds((prev) => {
        const reverted = new Set(prev);
        if (wasFavorited) {
          reverted.add(listingId);
        } else {
          reverted.delete(listingId);
        }
        return reverted;
      });
    }
  };

  return (
    <section
      id="browse-inventory"
      className="py-12 px-6 md:px-8 bg-surface max-w-7xl mx-auto flex flex-col gap-6 w-full"
    >
      <FilterBar
        key={`${type}-${filterBarKey}`}
        type={type}
        filters={filters}
        onFilterChange={handleFilterChange}
        onSearch={handleSearch}
        onSort={handleSort}
        onReset={handleResetFilters}
        totalCount={pagination.total}
        shownCount={listings.length}
        showFilters={showFilters}
      />

      {/* Full-width Cards Grid */}
      <div className="flex flex-col gap-6">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, idx) => (
              <SkeletonCard key={idx} />
            ))}
          </div>
        ) : listings.length === 0 ? (
          <div className="bg-surface-container-lowest rounded-2xl border border-surface-variant shadow-sm">
            <EmptyState
              icon="search_off"
              title="No properties match your filters"
              description={`We couldn't find any ${type === 'rent' ? 'rental' : 'sale'
                } listings matching your current search criteria. Try adjusting or clearing your filters.`}
              actionLabel="Reset All Filters"
              onAction={handleResetFilters}
            />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {listings.map((item) => (
                <PropertyCard
                  key={item.id}
                  listing={item}
                  variant={type}
                  isFavorited={favoritedIds.has(item.id)}
                  onFavoriteToggle={handleFavoriteToggle}
                />
              ))}
            </div>

            {pagination.totalPages > 1 && (
              <Pagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                onPageChange={handlePageChange}
              />
            )}
          </>
        )}
      </div>
    </section>
  );
}

export default function ListingGridView({ type = 'sale', onTotalChange, showFilters = true }) {
  return (
    <ListingGridViewContent
      key={type}
      type={type}
      onTotalChange={onTotalChange}
      showFilters={showFilters}
    />
  );
}
