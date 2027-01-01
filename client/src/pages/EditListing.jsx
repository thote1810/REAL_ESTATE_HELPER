import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import WizardHeader from '../components/WizardHeader';
import { FormField, Modal, Toast, StatusBadge } from '../components/ui';
import { formatPrice, formatArea } from '../lib/formatters';
import {
  Upload,
  X,
  CheckCircle2,
  Circle,
  AlertCircle,
  Save,
  Send,
  Trash2,
  ArrowLeft,
  Star,
  MapPin,
  Minus,
  Plus,
  BedDouble,
  Bath,
  Maximize2,
  Home,
} from 'lucide-react';

const WIZARD_STEPS = [
  'Location',
  'Details & Pricing',
  'Photos & Amenities',
  'Review & Publish',
];

const PROPERTY_TYPES = [
  'Apartment',
  'Villa',
  'Independent House',
  'Plot',
  'Townhouse',
  'Commercial',
];

const OWNERSHIP_TENURES = ['Freehold', 'Leasehold', 'Co-operative'];

const AMENITY_OPTIONS = [
  'Gym',
  'Swimming Pool',
  'Security',
  'Power Backup',
  'Lift/Elevator',
  'Parking',
  'Garden',
  'Club House',
  'Intercom',
  'Water Supply 24/7',
  'Gas Pipeline',
  'Fire Safety',
  'CCTV',
  'Modular Kitchen',
  'Wardrobe',
  'Air Conditioning',
  'Balcony',
  'Terrace',
];

function parseAmenities(raw) {
  if (Array.isArray(raw)) return raw;
  if (typeof raw === 'string' && raw.trim()) {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

function NumberStepper({ label, value, onChange, min = 0, max = 20 }) {
  const num = Number(value) || 0;
  return (
    <FormField label={label}>
      <div className="flex items-center justify-between bg-surface-container-low border border-surface-variant rounded-xl px-3 py-2">
        <button
          type="button"
          onClick={() => onChange(Math.max(min, num - 1))}
          disabled={num <= min}
          aria-label={`Decrease ${label}`}
          className="w-8 h-8 rounded-lg bg-surface-container-lowest border border-surface-variant flex items-center justify-center text-on-surface hover:text-primary hover:border-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <Minus className="w-4 h-4" />
        </button>
        <span className="font-headline-sm text-headline-sm text-on-surface tabular-nums px-2">
          {num}
        </span>
        <button
          type="button"
          onClick={() => onChange(Math.min(max, num + 1))}
          disabled={num >= max}
          aria-label={`Increase ${label}`}
          className="w-8 h-8 rounded-lg bg-surface-container-lowest border border-surface-variant flex items-center justify-center text-on-surface hover:text-primary hover:border-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
    </FormField>
  );
}

function ToggleSwitch({ label, checked, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`flex items-center justify-between w-full px-4 py-3 rounded-xl border transition-colors cursor-pointer ${
        checked
          ? 'bg-primary-fixed/40 border-primary text-on-primary-fixed'
          : 'bg-surface-container-low border-surface-variant text-on-surface-variant'
      }`}
    >
      <span className="font-label-md text-label-md">{label}</span>
      <span
        className={`w-10 h-6 rounded-full p-0.5 transition-colors flex items-center ${
          checked ? 'bg-primary justify-end' : 'bg-outline-variant justify-start'
        }`}
      >
        <span className="w-5 h-5 rounded-full bg-surface-container-lowest shadow-xs" />
      </span>
    </button>
  );
}

export default function EditListing() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState('');
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });
  const [isDragging, setIsDragging] = useState(false);

  const [formValues, setFormValues] = useState({
    title: '',
    address: '',
    price: '',
    property_type: 'Apartment',
    bedroom: 0,
    bathroom: 0,
    parking: 0,
    area: '',
    year_built: '',
    hoa_fee: '',
    lot_size: '',
    description: '',
    amenities: [],
    listing_type: 'sale',
    ownership_tenure: 'Freehold',
    pets_allowed: false,
    furnished: false,
    available_from: '',
  });

  // Images state
  const [existingImages, setExistingImages] = useState([]);
  const [newFiles, setNewFiles] = useState([]);
  const [newPreviews, setNewPreviews] = useState([]);

  const updateField = (key, value) => {
    setFormValues((prev) => ({ ...prev, [key]: value }));
  };

  // Fetch initial listing and verify ownership
  useEffect(() => {
    let cancelled = false;
    async function fetchListing() {
      try {
        const res = await api.get(`/listings/${id}`);
        const data = res.data;
        if (!data.is_owner) {
          navigate('/');
          return;
        }
        if (cancelled) return;

        setListing(data);
        setFormValues({
          title: data.title || (data.address ? data.address.split(',')[0].trim() : ''),
          address: data.address || '',
          price: data.price ? String(data.price) : '',
          property_type: data.property_type || 'Apartment',
          bedroom: Number(data.bedroom) || 0,
          bathroom: Number(data.bathroom) || 0,
          parking: Number(data.parking) || 0,
          area: data.area ? String(data.area) : '',
          year_built: data.year_built || data.built_in ? String(data.year_built || data.built_in) : '',
          hoa_fee: data.hoa_fee || data.hoa ? String(data.hoa_fee || data.hoa) : '',
          lot_size: data.lot_size ? String(data.lot_size) : '',
          description: data.description || '',
          amenities: parseAmenities(data.amenities),
          listing_type: data.type === 'rent' ? 'rent' : 'sale',
          ownership_tenure: data.ownership_tenure || 'Freehold',
          pets_allowed: Boolean(data.pets_allowed),
          furnished: Boolean(data.furnished),
          available_from: data.available_from ? String(data.available_from).slice(0, 10) : '',
        });
        setExistingImages(data.images || []);
      } catch (err) {
        console.error('Fetch listing error:', err);
        if (!cancelled) setError('Failed to load listing details');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchListing();
    return () => {
      cancelled = true;
    };
  }, [id, navigate]);

  const stageFiles = (files) => {
    const validFiles = Array.from(files).filter((file) =>
      file.type.startsWith('image/')
    );
    if (!validFiles.length) return;
    setNewFiles((prev) => [...prev, ...validFiles]);
    const previews = validFiles.map((file) => URL.createObjectURL(file));
    setNewPreviews((prev) => [...prev, ...previews]);
  };

  const handleFileChange = (e) => {
    if (e.target.files) {
      stageFiles(e.target.files);
      e.target.value = '';
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.length) {
      stageFiles(e.dataTransfer.files);
    }
  };

  const removeNewFile = (index) => {
    setNewFiles((prev) => prev.filter((_, i) => i !== index));
    setNewPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleDeleteExistingImage = async (imageId) => {
    if (!window.confirm('Delete this photo from your listing?')) return;
    try {
      await api.delete(`/images/${imageId}`);
      setExistingImages((prev) => prev.filter((img) => img.id !== imageId));
    } catch (err) {
      console.error('Delete image error:', err);
      setError('Failed to delete image');
    }
  };

  const handleSetPrimaryImage = (imageId) => {
    setExistingImages((prev) => {
      const target = prev.find((img) => img.id === imageId);
      if (!target) return prev;
      return [target, ...prev.filter((img) => img.id !== imageId)];
    });
  };

  const toggleAmenity = (amenity) => {
    setFormValues((prev) => {
      const exists = prev.amenities.includes(amenity);
      return {
        ...prev,
        amenities: exists
          ? prev.amenities.filter((a) => a !== amenity)
          : [...prev.amenities, amenity],
      };
    });
  };

  // Upload staged images to backend
  const uploadStagedImages = async () => {
    if (newFiles.length === 0) return;
    const formData = new FormData();
    newFiles.forEach((file) => {
      formData.append('images', file);
    });

    const res = await api.post(`/images/upload/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    setExistingImages((prev) => [...prev, ...(res.data.images || [])]);
    setNewFiles([]);
    setNewPreviews([]);
  };

  // Save draft or publish
  const handleSave = async (publish = false) => {
    setError('');
    if (publish) setPublishing(true);
    else setSaving(true);

    try {
      await uploadStagedImages();

      const res = await api.put(`/listings/${id}`, {
        title: formValues.title.trim() || formValues.address.split(',')[0].trim(),
        type: formValues.listing_type,
        property_type: formValues.property_type,
        price: formValues.price || 0,
        bedroom: formValues.bedroom,
        bathroom: formValues.bathroom,
        built_in: formValues.year_built || 0,
        year_built: formValues.year_built || null,
        parking: formValues.parking,
        lot_size: formValues.lot_size || 0,
        area: formValues.area || 0,
        hoa: formValues.hoa_fee || 0,
        hoa_fee: formValues.hoa_fee || null,
        description: formValues.description,
        amenities: formValues.amenities,
        ownership_tenure:
          formValues.listing_type === 'sale' ? formValues.ownership_tenure : null,
        pets_allowed:
          formValues.listing_type === 'rent' ? formValues.pets_allowed : false,
        furnished:
          formValues.listing_type === 'rent' ? formValues.furnished : false,
        available_from:
          formValues.listing_type === 'rent' && formValues.available_from
            ? formValues.available_from
            : null,
        active: publish,
      });

      if (res.data?.status) {
        setListing((prev) =>
          prev
            ? {
                ...prev,
                status: res.data.status,
                active: Boolean(res.data.active),
                rejection_reason:
                  res.data.status === 'pending' || res.data.status === 'draft'
                    ? null
                    : prev.rejection_reason,
              }
            : prev
        );
      }

      if (publish) {
        setShowPublishModal(false);
        navigate(`/view-listing/${id}`);
      } else {
        setToast({
          visible: true,
          message: res.data?.message || 'Draft saved successfully',
          type: 'success',
        });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error saving listing');
      setShowPublishModal(false);
    } finally {
      setSaving(false);
      setPublishing(false);
    }
  };

  // Listing Strength computation (max 100)
  const strengthChecks = useMemo(() => {
    const totalImages = existingImages.length + newPreviews.length;
    return [
      {
        label: 'Listing title added',
        points: 10,
        done: Boolean(formValues.title && formValues.title.trim().length > 0),
      },
      {
        label: 'Asking price set',
        points: 15,
        done: Number(formValues.price) > 0,
      },
      {
        label: 'Bedrooms specified',
        points: 10,
        done: Number(formValues.bedroom) > 0,
      },
      {
        label: 'Bathrooms specified',
        points: 10,
        done: Number(formValues.bathroom) > 0,
      },
      {
        label: 'Built-up area entered',
        points: 10,
        done: Number(formValues.area) > 0,
      },
      {
        label: 'Description (50+ chars)',
        points: 15,
        done: (formValues.description || '').trim().length >= 50,
      },
      {
        label: 'At least 1 photo uploaded',
        points: 20,
        done: totalImages >= 1,
      },
      {
        label: '3+ amenities selected',
        points: 10,
        done: formValues.amenities.length >= 3,
      },
    ];
  }, [formValues, existingImages.length, newPreviews.length]);

  const strengthScore = strengthChecks.reduce(
    (sum, item) => sum + (item.done ? item.points : 0),
    0
  );

  const strengthLabel =
    strengthScore <= 30
      ? 'Needs Work'
      : strengthScore <= 60
        ? 'Fair'
        : strengthScore <= 80
          ? 'Good'
          : 'Excellent';

  const previewCoverImage =
    existingImages[0]?.url || newPreviews[0] || null;
  const displayTitle =
    formValues.title.trim() ||
    (formValues.address ? formValues.address.split(',')[0].trim() : 'Untitled Property');

  if (loading) {
    return (
      <div className="pt-20 min-h-screen bg-surface flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const activePillClass = 'bg-primary text-on-primary shadow-sm border border-primary';
  const inactivePillClass =
    'bg-surface-container border border-outline-variant text-on-surface-variant hover:bg-surface-container-high';

  return (
    <div className="pt-20 pb-28 min-h-screen bg-surface">
      <WizardHeader
        steps={WIZARD_STEPS}
        currentStep={1}
        title="Add / Edit Residence Listing"
        breadcrumbLabel="Step 2 • Details & Pricing"
      />

      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-8">
        {error && (
          <div
            role="alert"
            className="mb-6 bg-error-container text-on-error-container px-4 py-3 rounded-xl font-body-md text-body-md flex items-center gap-2.5"
          >
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {listing?.status === 'declined' && listing?.rejection_reason && (
          <div className="mb-6 bg-error-container/70 border border-error/25 text-on-error-container px-5 py-4 rounded-2xl flex items-start gap-3">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-error" />
            <div>
              <p className="font-label-md text-label-md font-bold text-error">
                Listing Declined by Admin
              </p>
              <p className="font-body-md text-body-md mt-1">
                {listing.rejection_reason}
              </p>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                Update the details below and click &ldquo;Submit for Verification&rdquo; to request another review.
              </p>
            </div>
          </div>
        )}

        {(listing?.status === 'active' || listing?.active) && (
          <div className="mb-6 bg-tertiary-fixed/60 border border-tertiary/20 text-on-tertiary-fixed px-5 py-4 rounded-2xl flex items-start gap-3">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-tertiary" />
            <div>
              <p className="font-label-md text-label-md font-bold">
                Editing an Approved Listing
              </p>
              <p className="font-body-sm text-body-sm mt-0.5">
                Any changes you save (or photo updates) will temporarily hide this listing and send it back to Pending Review for admin re-verification.
              </p>
            </div>
          </div>
        )}

        {listing?.status === 'pending' && (
          <div className="mb-6 bg-secondary-fixed/70 border border-primary/20 text-on-secondary-fixed px-5 py-4 rounded-2xl flex items-start gap-3">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-primary" />
            <div>
              <p className="font-label-md text-label-md font-bold">
                Pending Admin Verification
              </p>
              <p className="font-body-sm text-body-sm mt-0.5">
                This property is awaiting admin approval and is not publicly visible yet. You will receive an email once it is approved or declined.
              </p>
            </div>
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* LEFT COLUMN */}
          <div className="flex-1 max-w-2xl w-full">
            {/* Section A — Location Verified Banner */}
            <div className="bg-surface-container-lowest rounded-2xl p-6 mb-6 border border-surface-variant">
              <div className="bg-surface-container-low border border-surface-container-high rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="font-label-caps text-label-caps uppercase text-primary">
                      Location Verified
                    </p>
                    <p className="font-label-md text-label-md text-on-surface mt-0.5 break-words">
                      {formValues.address || listing?.address || 'Address verified'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    navigate('/add-listing', {
                      state: {
                        listingId: id,
                        address: formValues.address,
                      },
                    })
                  }
                  className="inline-flex items-center gap-1.5 self-start sm:self-center shrink-0 px-3.5 py-1.5 rounded-full bg-surface-container hover:bg-primary-fixed text-primary font-label-sm text-label-sm transition-colors cursor-pointer"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Edit Location</span>
                </button>
              </div>
            </div>

            {/* Section B — Listing Intent */}
            <section className="bg-surface-container-lowest rounded-2xl p-6 mb-6 border border-surface-variant space-y-6">
              <div>
                <h2 className="font-headline-sm text-headline-sm text-on-surface">
                  Listing Intent &amp; Property Type
                </h2>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                  What would you like to do with this property?
                </p>
              </div>

              <div>
                <p className="font-label-sm text-label-sm text-on-surface-variant mb-2.5">
                  What would you like to do with this property?
                </p>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => updateField('listing_type', 'sale')}
                    className={`px-5 py-2 rounded-full font-label-md text-label-md transition-all cursor-pointer ${
                      formValues.listing_type === 'sale'
                        ? activePillClass
                        : inactivePillClass
                    }`}
                  >
                    For Sale
                  </button>
                  <button
                    type="button"
                    onClick={() => updateField('listing_type', 'rent')}
                    className={`px-5 py-2 rounded-full font-label-md text-label-md transition-all cursor-pointer ${
                      formValues.listing_type === 'rent'
                        ? activePillClass
                        : inactivePillClass
                    }`}
                  >
                    For Rent
                  </button>
                </div>
              </div>

              <FormField label="Listing Headline" htmlFor="listing-title">
                <input
                  id="listing-title"
                  type="text"
                  placeholder="e.g. Sunlit 3BHK Corner Residence in Indiranagar"
                  value={formValues.title}
                  onChange={(e) => updateField('title', e.target.value)}
                  className="w-full px-4 py-3 bg-surface-container-low border border-surface-variant rounded-xl font-body-md text-body-md text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </FormField>

              <div>
                <p className="font-label-sm text-label-sm text-on-surface-variant mb-2.5">
                  Property Type
                </p>
                <div className="flex flex-wrap gap-2">
                  {PROPERTY_TYPES.map((pt) => (
                    <button
                      key={pt}
                      type="button"
                      onClick={() => updateField('property_type', pt)}
                      className={`px-4 py-2 rounded-full font-label-sm text-label-sm transition-all cursor-pointer ${
                        formValues.property_type === pt
                          ? activePillClass
                          : inactivePillClass
                      }`}
                    >
                      {pt}
                    </button>
                  ))}
                </div>
              </div>

              {formValues.listing_type === 'sale' && (
                <div>
                  <p className="font-label-sm text-label-sm text-on-surface-variant mb-2.5">
                    Ownership Tenure
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {OWNERSHIP_TENURES.map((tenure) => (
                      <button
                        key={tenure}
                        type="button"
                        onClick={() => updateField('ownership_tenure', tenure)}
                        className={`px-4 py-2 rounded-full font-label-sm text-label-sm transition-all cursor-pointer ${
                          formValues.ownership_tenure === tenure
                            ? activePillClass
                            : inactivePillClass
                        }`}
                      >
                        {tenure}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Section C — Financials */}
            <section className="bg-surface-container-lowest rounded-2xl p-6 mb-6 border border-surface-variant space-y-5">
              <div>
                <h2 className="font-headline-sm text-headline-sm text-on-surface">
                  Financials &amp; Specifications
                </h2>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                  Accurate pricing and room counts improve search visibility.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  label={
                    formValues.listing_type === 'rent'
                      ? 'Monthly Rent'
                      : 'Asking Price'
                  }
                  required
                  htmlFor="listing-price"
                >
                  <div className="relative flex items-center">
                    <span className="absolute left-3.5 font-label-md text-label-md text-primary pointer-events-none">
                      ₹
                    </span>
                    <input
                      id="listing-price"
                      type="number"
                      min="0"
                      placeholder="e.g. 4500000"
                      value={formValues.price}
                      onChange={(e) => updateField('price', e.target.value)}
                      className="w-full pl-8 pr-4 py-2.5 bg-surface-container-low border border-surface-variant rounded-xl font-body-md text-body-md text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </FormField>

                <FormField
                  label="HOA / Maintenance Fee (optional)"
                  htmlFor="hoa-fee"
                >
                  <div className="relative flex items-center">
                    <input
                      id="hoa-fee"
                      type="number"
                      min="0"
                      placeholder="e.g. 3500"
                      value={formValues.hoa_fee}
                      onChange={(e) => updateField('hoa_fee', e.target.value)}
                      className="w-full pl-4 pr-14 py-2.5 bg-surface-container-low border border-surface-variant rounded-xl font-body-md text-body-md text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                    <span className="absolute right-3.5 font-label-sm text-label-sm text-outline pointer-events-none">
                      ₹/mo
                    </span>
                  </div>
                </FormField>

                <NumberStepper
                  label="Bedrooms"
                  value={formValues.bedroom}
                  onChange={(val) => updateField('bedroom', val)}
                  min={0}
                  max={20}
                />

                <NumberStepper
                  label="Bathrooms"
                  value={formValues.bathroom}
                  onChange={(val) => updateField('bathroom', val)}
                  min={0}
                  max={20}
                />

                <FormField label="Year Built" htmlFor="year-built">
                  <input
                    id="year-built"
                    type="number"
                    min="1800"
                    max="2035"
                    placeholder="e.g. 2019"
                    value={formValues.year_built}
                    onChange={(e) => updateField('year_built', e.target.value)}
                    className="w-full px-4 py-2.5 bg-surface-container-low border border-surface-variant rounded-xl font-body-md text-body-md text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </FormField>

                <FormField label="Super Built-up Area" htmlFor="built-area">
                  <div className="relative flex items-center">
                    <input
                      id="built-area"
                      type="number"
                      min="0"
                      placeholder="e.g. 1850"
                      value={formValues.area}
                      onChange={(e) => updateField('area', e.target.value)}
                      className="w-full pl-4 pr-14 py-2.5 bg-surface-container-low border border-surface-variant rounded-xl font-body-md text-body-md text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                    <span className="absolute right-3.5 font-label-sm text-label-sm text-outline pointer-events-none">
                      sqft
                    </span>
                  </div>
                </FormField>

                <NumberStepper
                  label="Parking Spaces"
                  value={formValues.parking}
                  onChange={(val) => updateField('parking', val)}
                  min={0}
                  max={10}
                />

                <FormField label="Lot Size (optional)" htmlFor="lot-size">
                  <div className="relative flex items-center">
                    <input
                      id="lot-size"
                      type="number"
                      min="0"
                      placeholder="e.g. 2400"
                      value={formValues.lot_size}
                      onChange={(e) => updateField('lot_size', e.target.value)}
                      className="w-full pl-4 pr-14 py-2.5 bg-surface-container-low border border-surface-variant rounded-xl font-body-md text-body-md text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                    <span className="absolute right-3.5 font-label-sm text-label-sm text-outline pointer-events-none">
                      sqft
                    </span>
                  </div>
                </FormField>
              </div>

              {formValues.listing_type === 'rent' && (
                <div className="pt-4 border-t border-surface-variant grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <ToggleSwitch
                    label="Pets Allowed"
                    checked={formValues.pets_allowed}
                    onChange={(val) => updateField('pets_allowed', val)}
                  />
                  <ToggleSwitch
                    label="Furnished"
                    checked={formValues.furnished}
                    onChange={(val) => updateField('furnished', val)}
                  />
                  <FormField
                    label="Available From"
                    htmlFor="available-from"
                    className="sm:col-span-2"
                  >
                    <input
                      id="available-from"
                      type="date"
                      value={formValues.available_from}
                      onChange={(e) =>
                        updateField('available_from', e.target.value)
                      }
                      className="w-full px-4 py-2.5 bg-surface-container-low border border-surface-variant rounded-xl font-body-md text-body-md text-on-surface focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </FormField>
                </div>
              )}
            </section>

            {/* Section D — Description */}
            <section className="bg-surface-container-lowest rounded-2xl p-6 mb-6 border border-surface-variant">
              <div className="mb-4">
                <h2 className="font-headline-sm text-headline-sm text-on-surface">
                  Property Description
                </h2>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                  Share details about natural light, layout, upgrades, and neighborhood access.
                </p>
              </div>
              <textarea
                rows={6}
                maxLength={2000}
                value={formValues.description}
                onChange={(e) => updateField('description', e.target.value)}
                placeholder="Describe the property's key features, neighborhood highlights, and what makes it special..."
                className="w-full resize-none bg-surface-container-low rounded-xl p-4 border border-surface-variant font-body-md text-body-md text-on-surface placeholder:text-outline focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <div className="mt-2 flex items-center justify-between font-body-sm text-body-sm text-outline">
                <span>Minimum 50 characters recommended for listing strength.</span>
                <span className="font-mono">
                  {formValues.description.length} / 2000 characters
                </span>
              </div>
            </section>

            {/* Section E — Amenities */}
            <section className="bg-surface-container-lowest rounded-2xl p-6 mb-6 border border-surface-variant">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="font-headline-sm text-headline-sm text-on-surface">
                    Amenities &amp; Features
                  </h2>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                    Select all features available at the property or complex.
                  </p>
                </div>
                <span className="font-label-sm text-label-sm text-primary bg-primary-fixed px-3 py-1 rounded-full">
                  {formValues.amenities.length} selected
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {AMENITY_OPTIONS.map((amenity) => {
                  const selected = formValues.amenities.includes(amenity);
                  return (
                    <button
                      key={amenity}
                      type="button"
                      onClick={() => toggleAmenity(amenity)}
                      className={`px-3 py-1.5 rounded-full font-label-sm text-label-sm border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-primary-fixed text-on-primary-fixed border-primary'
                          : 'bg-surface-container border-surface-variant text-on-surface-variant hover:bg-surface-container-high'
                      }`}
                    >
                      {amenity}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Section F — Photo Manager */}
            <section className="bg-surface-container-lowest rounded-2xl p-6 mb-6 border border-surface-variant">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="font-headline-sm text-headline-sm text-on-surface">
                    Property Photos
                  </h2>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                    High-resolution cover photos boost buyer engagement.
                  </p>
                </div>
                <span className="font-label-sm text-label-sm text-on-surface-variant">
                  {existingImages.length + newPreviews.length} photos
                </span>
              </div>

              <label
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`block border-2 border-dashed rounded-2xl p-10 text-center bg-surface-container-low cursor-pointer transition-colors ${
                  isDragging
                    ? 'border-primary bg-primary-fixed/20'
                    : 'border-surface-variant hover:border-primary'
                }`}
              >
                <Upload className="w-9 h-9 text-primary mx-auto mb-3" />
                <p className="font-label-md text-label-md text-on-surface">
                  Drop photos here or click to browse
                </p>
                <p className="font-body-sm text-body-sm text-outline mt-1">
                  JPEG, PNG, WebP up to 10MB each
                </p>
                <input
                  type="file"
                  multiple
                  accept="image/jpeg, image/png, image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>

              {(existingImages.length > 0 || newPreviews.length > 0) && (
                <div className="flex flex-wrap gap-3 mt-5">
                  {existingImages.map((img, index) => (
                    <div
                      key={img.id}
                      className="relative w-32 h-24 rounded-xl overflow-hidden group border border-surface-variant bg-surface-container"
                    >
                      <img
                        src={img.url}
                        alt={`Property ${index + 1}`}
                        className="object-cover w-full h-full"
                      />

                      {index === 0 ? (
                        <span className="absolute bottom-0 left-0 right-0 bg-primary/80 text-on-primary text-label-caps text-[10px] text-center py-0.5 uppercase tracking-wider">
                          Primary Cover
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleSetPrimaryImage(img.id)}
                          title="Set as primary cover"
                          aria-label="Set as primary cover"
                          className="absolute top-1 left-1 w-6 h-6 rounded-full bg-inverse-surface/80 text-inverse-on-surface flex items-center justify-center hover:bg-primary transition-colors cursor-pointer"
                        >
                          <Star className="w-3.5 h-3.5" />
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleDeleteExistingImage(img.id)}
                        title="Delete photo"
                        aria-label="Delete photo"
                        className="absolute top-1 right-1 w-6 h-6 rounded-full bg-inverse-surface/80 text-inverse-on-surface flex items-center justify-center hover:bg-error transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}

                  {newPreviews.map((preview, idx) => (
                    <div
                      key={`staged-${idx}`}
                      className="relative w-32 h-24 rounded-xl overflow-hidden group border-2 border-dashed border-primary bg-surface-container"
                    >
                      <img
                        src={preview}
                        alt={`Staged upload ${idx + 1}`}
                        className="object-cover w-full h-full"
                      />
                      <span className="absolute bottom-0 left-0 right-0 bg-inverse-surface/80 text-inverse-on-surface text-label-caps text-[10px] text-center py-0.5 uppercase">
                        Pending Save
                      </span>
                      <button
                        type="button"
                        onClick={() => removeNewFile(idx)}
                        title="Remove staged photo"
                        aria-label="Remove staged photo"
                        className="absolute top-1 right-1 w-6 h-6 rounded-full bg-inverse-surface/80 text-inverse-on-surface flex items-center justify-center hover:bg-error transition-colors cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* RIGHT SIDEBAR */}
          <aside className="w-80 hidden lg:block sticky top-44 shrink-0">
            {/* 1. Listing Strength Gauge */}
            <div className="bg-surface-container-lowest rounded-2xl p-5 border border-surface-variant mb-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-headline-sm text-headline-sm text-on-surface">
                  Listing Strength
                </h3>
                <span className="font-label-caps text-label-caps uppercase bg-primary-fixed text-on-primary-fixed px-2.5 py-0.5 rounded-full">
                  {strengthScore}% • {strengthLabel}
                </span>
              </div>

              <div className="rounded-full bg-surface-container-high h-2.5 overflow-hidden mb-4">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-primary to-secondary-container transition-all duration-300"
                  style={{ width: `${strengthScore}%` }}
                />
              </div>

              <ul className="space-y-2">
                {strengthChecks.map((item) => (
                  <li
                    key={item.label}
                    className="flex items-center justify-between font-body-sm text-body-sm"
                  >
                    <span
                      className={`flex items-center gap-2 ${
                        item.done ? 'text-on-surface' : 'text-on-surface-variant'
                      }`}
                    >
                      {item.done ? (
                        <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-outline shrink-0" />
                      )}
                      <span>{item.label}</span>
                    </span>
                    <span className="font-mono text-outline">
                      +{item.points}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* 2. Buyer Feed Preview */}
            <div className="bg-surface-container-lowest rounded-2xl p-5 border border-surface-variant mb-4">
              <div className="flex items-center justify-between mb-3">
                <span className="font-label-caps text-label-caps uppercase text-primary bg-primary-fixed px-2.5 py-0.5 rounded-full">
                  Live Preview
                </span>
                <StatusBadge
                  status={
                    formValues.listing_type === 'rent' ? 'for-rent' : 'for-sale'
                  }
                />
              </div>

              <div className="relative h-36 rounded-xl overflow-hidden bg-surface-container-high mb-3">
                {previewCoverImage ? (
                  <img
                    src={previewCoverImage}
                    alt="Listing cover preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-outline">
                    <Home className="w-8 h-8 mb-1 opacity-60" />
                    <span className="font-body-sm text-body-sm">No photos yet</span>
                  </div>
                )}
                <span className="absolute bottom-2 left-2 bg-surface-container-lowest/90 backdrop-blur-md text-on-surface px-2.5 py-0.5 rounded-full font-label-caps text-label-caps uppercase">
                  {formValues.property_type}
                </span>
              </div>

              <p className="font-headline-md text-headline-md text-primary font-bold">
                {formatPrice(formValues.price, formValues.listing_type)}
              </p>
              <p className="font-label-md text-label-md text-on-surface truncate mt-0.5">
                {displayTitle}
              </p>
              <p className="font-body-sm text-body-sm text-on-surface-variant truncate mb-3">
                {formValues.address || 'Property address'}
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-surface-container-high font-label-sm text-label-sm text-on-surface-variant">
                <span className="inline-flex items-center gap-1 bg-surface-container-low px-2.5 py-1 rounded-lg">
                  <BedDouble className="w-3.5 h-3.5 text-primary" />
                  {formValues.bedroom || 0} Beds
                </span>
                <span className="inline-flex items-center gap-1 bg-surface-container-low px-2.5 py-1 rounded-lg">
                  <Bath className="w-3.5 h-3.5 text-primary" />
                  {formValues.bathroom || 0} Baths
                </span>
                <span className="inline-flex items-center gap-1 bg-surface-container-low px-2.5 py-1 rounded-lg">
                  <Maximize2 className="w-3.5 h-3.5 text-primary" />
                  {formValues.area ? formatArea(formValues.area) : '— sqft'}
                </span>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Sticky Bottom Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-surface-container-lowest/95 backdrop-blur-md border-t border-surface-variant py-4 px-6 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-outline-variant text-on-surface hover:bg-surface-container font-label-md text-label-md transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => handleSave(false)}
            disabled={saving || publishing}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-surface-container text-on-surface hover:bg-surface-container-high disabled:opacity-50 font-label-md text-label-md transition-colors cursor-pointer"
          >
            {saving ? (
              <span className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>Save Draft</span>
          </button>

          <button
            type="button"
            onClick={() => setShowPublishModal(true)}
            disabled={saving || publishing}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-on-primary shadow-sm hover:bg-secondary-container disabled:opacity-50 font-label-md text-label-md transition-colors cursor-pointer"
          >
            {publishing ? (
              <span className="w-4 h-4 border-2 border-on-primary border-t-transparent rounded-full animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            <span>Submit for Verification</span>
          </button>
        </div>
      </div>

      {/* Submit for Verification Confirmation Modal */}
      <Modal
        open={showPublishModal}
        onClose={() => !publishing && setShowPublishModal(false)}
        title="Submit Listing for Verification?"
        footer={
          <>
            <button
              type="button"
              onClick={() => setShowPublishModal(false)}
              disabled={publishing}
              className="px-4 py-2 rounded-xl border border-outline-variant text-on-surface-variant hover:bg-surface-container font-label-md text-label-md transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => handleSave(true)}
              disabled={publishing}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-primary hover:bg-secondary-container text-on-primary font-label-md text-label-md transition-colors cursor-pointer"
            >
              {publishing ? (
                <span className="w-4 h-4 border-2 border-on-primary border-t-transparent rounded-full animate-spin" />
              ) : (
                <span>Submit for Review</span>
              )}
            </button>
          </>
        }
      >
        <p className="mb-4">
          Your property will be sent to an admin for verification. It will appear publicly on the marketplace only after it is approved. You will receive an email notification with the decision.
        </p>

        <div className="bg-surface-container-low border border-surface-variant rounded-xl p-4 flex items-center gap-3">
          <div className="w-16 h-16 rounded-lg overflow-hidden bg-surface-container-high shrink-0">
            {previewCoverImage ? (
              <img
                src={previewCoverImage}
                alt="Preview"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-outline">
                <Home className="w-6 h-6" />
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-headline-sm text-headline-sm text-primary font-bold">
                {formatPrice(formValues.price, formValues.listing_type)}
              </span>
              <StatusBadge
                status={
                  formValues.listing_type === 'rent' ? 'for-rent' : 'for-sale'
                }
              />
            </div>
            <p className="font-label-md text-label-md text-on-surface truncate mt-0.5">
              {displayTitle}
            </p>
            <p className="font-body-sm text-body-sm text-on-surface-variant truncate">
              {formValues.bedroom || 0} Beds • {formValues.bathroom || 0} Baths •{' '}
              {formValues.area ? formatArea(formValues.area) : 'Area N/A'}
            </p>
          </div>
        </div>
      </Modal>

      {/* Draft Saved Toast */}
      <Toast
        visible={toast.visible}
        message={toast.message}
        type={toast.type}
        onDismiss={() => setToast((prev) => ({ ...prev, visible: false }))}
      />
    </div>
  );
}
