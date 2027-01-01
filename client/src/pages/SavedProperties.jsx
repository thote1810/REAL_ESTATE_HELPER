import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import PropertyCard from '../components/PropertyCard';
import { SkeletonCard, EmptyState, Toast } from '../components/ui';

export default function SavedProperties() {
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('info');
  const [toastVisible, setToastVisible] = useState(false);

  const showToast = (message, type = 'info') => {
    setToastMessage(message);
    setToastType(type);
    setToastVisible(true);
  };

  const loadFavorites = async () => {
    setLoading(true);
    try {
      const res = await api.get('/favorites');
      setFavorites(res.data || []);
    } catch (err) {
      console.error('Failed to load favorites:', err);
      showToast('Failed to load saved properties', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFavorites();
  }, []);

  const handleFavoriteToggle = async (listingId) => {
    // Optimistic removal from the saved view
    const removedItem = favorites.find((item) => item.id === listingId);
    setFavorites((prev) => prev.filter((item) => item.id !== listingId));

    try {
      await api.post(`/favorites/${listingId}`);
      showToast('Removed from saved properties', 'info');
    } catch (err) {
      console.error('Failed to toggle favorite:', err);
      if (removedItem) {
        setFavorites((prev) => [removedItem, ...prev]);
      }
      showToast('Failed to update favorite', 'error');
    }
  };

  return (
    <div className="w-full min-h-screen bg-surface">
      <Toast
        message={toastMessage}
        type={toastType}
        visible={toastVisible}
        onDismiss={() => setToastVisible(false)}
      />

      <div className="w-full max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-8">
        {/* Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-outline">
              <Link to="/profile" className="font-label-caps text-label-caps uppercase tracking-wider hover:text-primary transition-colors">
                Dashboard
              </Link>
              <span className="text-xs">/</span>
              <span className="font-label-caps text-label-caps uppercase tracking-wider text-primary font-bold">
                Saved Properties
              </span>
            </div>
            <h1 className="font-headline-xl text-headline-xl text-on-surface tracking-tight">
              Saved Properties
            </h1>
            <p className="font-body-md text-body-md text-on-surface-variant">
              Keep track of homes and rentals you are interested in.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-on-primary hover:bg-secondary font-label-md text-label-md rounded-full shadow-md transition-all cursor-pointer active:scale-95"
            >
              <span className="material-symbols-outlined text-lg">explore</span>
              <span>Explore Marketplace</span>
            </Link>
          </div>
        </div>

        {/* Content Section */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : favorites.length === 0 ? (
          <div className="bg-surface-container-lowest rounded-2xl p-12 text-center border border-surface-variant/40 shadow-xs">
            <EmptyState
              title="No saved properties yet"
              message="Click the heart icon on any property card or listing detail page to save homes here."
              actionLabel="Browse Homes For Sale"
              onAction={() => navigate('/')}
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {favorites.map((listing) => (
              <PropertyCard
                key={listing.id}
                listing={listing}
                isFavorited={true}
                onFavoriteToggle={handleFavoriteToggle}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}