import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  Building2, 
  MapPin, 
  IndianRupee, 
  Sparkles, 
  Check, 
  ArrowLeft, 
  Image as ImageIcon,
  ShieldAlert,
  ShieldCheck,
  Clock,
  Trash2,
  Plus,
  X,
  AlertTriangle,
  Eye,
  Lock
} from 'lucide-react';
import { api } from '../services/api';
import { AMENITIES_LIST, NASHIK_DESTINATIONS } from '../data/seedData';
import { AccommodationCategory, Property } from '../types';
import { useAuth } from '../context/AuthContext';
import { useStays } from '../context/StayContext';
import { PropertyImageUploader, ImageItem } from '../components/PropertyImageUploader';

export const EditListingPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated, openAuthModal } = useAuth();
  const { refreshProperties } = useStays();

  const [isLoading, setIsLoading] = useState(true);
  const [property, setProperty] = useState<Property | null>(null);
  const [isOwner, setIsOwner] = useState(false);

  // Form states
  const [title, setTitle] = useState('');
  const [tagline, setTagline] = useState('');
  const [city, setCity] = useState('Nashik');
  const [area, setArea] = useState('Panchavati');
  const [address, setAddress] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [googleMapsUrl, setGoogleMapsUrl] = useState('');
  const [checkInTime, setCheckInTime] = useState('12:00 PM');
  const [checkOutTime, setCheckOutTime] = useState('10:00 AM');
  const [distanceToGhats, setDistanceToGhats] = useState('');
  const [category, setCategory] = useState<AccommodationCategory>('guest-houses');
  const [propertyType, setPropertyType] = useState('Heritage Wada Suite');
  const [guestCapacity, setGuestCapacity] = useState(4);
  const [bedrooms, setBedrooms] = useState(2);
  const [beds, setBeds] = useState(2);
  const [bathrooms, setBathrooms] = useState(2);
  const [pricePerNight, setPricePerNight] = useState(3200);
  const [cleaningFee, setCleaningFee] = useState(350);
  const [description, setDescription] = useState('');
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [imageItems, setImageItems] = useState<ImageItem[]>([]);
  const [houseRules, setHouseRules] = useState<string[]>([]);
  const [newRule, setNewRule] = useState('');
  const [kumbhGuidelines, setKumbhGuidelines] = useState<string[]>([]);
  const [newGuideline, setNewGuideline] = useState('');
  const [isApproximateLocation, setIsApproximateLocation] = useState(true);
  const [isInstantBook, setIsInstantBook] = useState(true);
  const [isFreeCancellation, setIsFreeCancellation] = useState(true);

  // Action states
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successToast, setSuccessToast] = useState(false);

  useEffect(() => {
    async function loadProperty() {
      if (!id) return;
      setIsLoading(true);
      try {
        const res = await api.getProperty(id);
        if (res.success && res.property) {
          const prop = res.property;
          setProperty(prop);

          // Check ownership
          const ownerId = prop.ownerId || prop.host?.id;
          const userOwns = Boolean(user && (ownerId === user.id || prop.host?.id === user.id));
          setIsOwner(userOwns);

          // Populate form fields
          setTitle(prop.title || '');
          setTagline(prop.tagline || '');
          setCity(prop.city || 'Nashik');
          setArea(prop.area || 'Panchavati');
          setAddress(prop.address || '');
          setContactNumber(prop.contactNumber || '');
          setGoogleMapsUrl(prop.googleMapsUrl || prop.mapUrl || '');
          setCheckInTime(prop.checkInTime || '12:00 PM');
          setCheckOutTime(prop.checkOutTime || '10:00 AM');
          setDistanceToGhats(prop.distanceToGhats || '');
          setCategory(prop.category || 'guest-houses');
          setPropertyType(prop.propertyType || 'Heritage Wada Suite');
          setGuestCapacity(prop.guestCapacity || 4);
          setBedrooms(prop.bedrooms || 2);
          setBeds(prop.beds || 2);
          setBathrooms(prop.bathrooms || 1);
          setPricePerNight(prop.pricePerNight || 2500);
          setCleaningFee(prop.cleaningFee || 350);
          setDescription(prop.description || '');
          setSelectedAmenities(prop.amenities || []);
          
          // Populate images
          if (prop.imageMeta && prop.imageMeta.length > 0) {
            setImageItems(prop.imageMeta.map((m, idx) => ({
              id: m.id || `img_${idx}`,
              url: m.url,
              caption: m.caption || '',
              fileName: m.fileName || `photo_${idx + 1}.jpg`,
              fileSize: m.fileSize || 200000,
              isPrimary: m.isPrimary || idx === 0,
              sortOrder: m.sortOrder || idx
            })));
          } else if (prop.images && prop.images.length > 0) {
            setImageItems(prop.images.map((url, idx) => ({
              id: `img_${idx}`,
              url,
              caption: '',
              fileName: `photo_${idx + 1}.jpg`,
              fileSize: 200000,
              isPrimary: idx === 0,
              sortOrder: idx
            })));
          } else {
            setImageItems([]);
          }

          setHouseRules(prop.houseRules || []);
          setKumbhGuidelines(prop.kumbhGuidelines || []);
          setIsApproximateLocation(Boolean(prop.isApproximateLocation));
          setIsInstantBook(prop.isInstantBook !== undefined ? prop.isInstantBook : true);
          setIsFreeCancellation(prop.isFreeCancellation !== undefined ? prop.isFreeCancellation : true);
        } else {
          setErrorMessage('Listing could not be found.');
        }
      } catch (err: any) {
        setErrorMessage('Failed to load listing details.');
      } finally {
        setIsLoading(false);
      }
    }

    loadProperty();
  }, [id, user]);

  const toggleAmenity = (amenityId: string) => {
    setSelectedAmenities(prev =>
      prev.includes(amenityId) ? prev.filter(a => a !== amenityId) : [...prev, amenityId]
    );
  };

  const handleAddRule = () => {
    if (newRule.trim()) {
      setHouseRules(prev => [...prev, newRule.trim()]);
      setNewRule('');
    }
  };

  const handleRemoveRule = (index: number) => {
    setHouseRules(prev => prev.filter((_, i) => i !== index));
  };

  const handleAddGuideline = () => {
    if (newGuideline.trim()) {
      setKumbhGuidelines(prev => [...prev, newGuideline.trim()]);
      setNewGuideline('');
    }
  };

  const handleRemoveGuideline = (index: number) => {
    setKumbhGuidelines(prev => prev.filter((_, i) => i !== index));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !property) return;

    if (!user || !isOwner) {
      alert('You are not authorized to edit this listing.');
      return;
    }

    if (imageItems.length === 0) {
      setErrorMessage('Listing must have at least one photograph.');
      return;
    }

    setIsSaving(true);
    setErrorMessage('');

    try {
      const payload: Partial<Property> = {
        title,
        tagline,
        city: 'Nashik',
        area,
        address: address || `${area}, Nashik`,
        contactNumber,
        mapUrl: googleMapsUrl,
        googleMapsUrl,
        checkInTime,
        checkOutTime,
        distanceToGhats: distanceToGhats || '500m to Ramkund Ghat',
        category,
        propertyType,
        guestCapacity: Number(guestCapacity),
        bedrooms: Number(bedrooms),
        beds: Number(beds),
        bathrooms: Number(bathrooms),
        pricePerNight: Number(pricePerNight),
        cleaningFee: Number(cleaningFee),
        description,
        amenities: selectedAmenities,
        images: imageItems.map(img => img.url),
        imageMeta: imageItems.map((img, idx) => ({
          id: img.id,
          url: img.url,
          caption: img.caption || '',
          isPrimary: img.isPrimary || idx === 0,
          sortOrder: idx,
          fileName: img.fileName,
          fileSize: img.fileSize
        })),
        houseRules,
        kumbhGuidelines,
        isInstantBook,
        isFreeCancellation,
        isApproximateLocation
      };

      const res = await api.updateProperty(id, payload);
      if (res.success) {
        setSuccessToast(true);
        await refreshProperties();
        setTimeout(() => {
          navigate(`/stay/${id}`);
        }, 1200);
      } else {
        setErrorMessage(res.message || 'Failed to update listing.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'An error occurred while saving.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!id || !property) return;
    if (!user || !isOwner) {
      alert('You are not authorized to delete this listing.');
      return;
    }

    setIsDeleting(true);
    try {
      const res = await api.deleteProperty(id);
      if (res.success) {
        await refreshProperties();
        navigate('/host/dashboard');
      } else {
        alert(res.message || 'Failed to delete listing.');
      }
    } catch (err: any) {
      alert(err.message || 'Error occurred while deleting listing.');
    } finally {
      setIsDeleting(false);
      setShowDeleteModal(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[#FCFAF7]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#C85A17]" />
      </div>
    );
  }

  // Not authenticated
  if (!isAuthenticated) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center bg-[#FCFAF7]">
        <div className="w-16 h-16 rounded-full bg-[#FAF3EA] text-[#C85A17] flex items-center justify-center mb-4">
          <Lock className="w-8 h-8" />
        </div>
        <h2 className="font-heading font-bold text-2xl text-[#1F2937]">Authentication Required</h2>
        <p className="text-xs text-[#78716C] mt-2 max-w-sm">
          Please log in to edit and manage your property listing on KumbhNivas.
        </p>
        <button
          onClick={() => openAuthModal('login', 'Log in to edit your listing')}
          className="mt-5 px-6 py-2.5 bg-[#C85A17] hover:bg-[#B34D10] text-white rounded-full text-xs font-bold shadow-xs transition-all"
        >
          Log in
        </button>
      </div>
    );
  }

  // Not the owner
  if (!isOwner) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center bg-[#FCFAF7]">
        <div className="w-16 h-16 rounded-full bg-[#FEF2F2] text-[#DC2626] flex items-center justify-center mb-4">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h2 className="font-heading font-bold text-2xl text-[#1F2937]">Access Restricted</h2>
        <p className="text-xs text-[#78716C] mt-2 max-w-sm">
          You do not have permission to edit this listing. Only the verified owner who created this stay can make changes.
        </p>
        <div className="mt-5 flex items-center gap-3">
          <Link
            to={id ? `/stay/${id}` : '/explore'}
            className="px-5 py-2 bg-[#FAF6F0] hover:bg-[#F5EFE6] border border-[#EFE8DE] text-xs font-bold text-[#1F2937] rounded-full transition-colors"
          >
            View Listing
          </Link>
          <Link
            to="/host/dashboard"
            className="px-5 py-2 bg-[#C85A17] hover:bg-[#B34D10] text-white text-xs font-bold rounded-full transition-all shadow-xs"
          >
            My Host Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div id="edit-listing-page" className="min-h-screen pb-24 lg:pb-16 bg-[#FCFAF7]">
      
      {/* Toast Notification */}
      {successToast && (
        <div className="fixed top-20 right-6 z-50 bg-[#15803D] text-white px-5 py-3 rounded-2xl shadow-lg flex items-center gap-2 text-xs font-bold animate-in fade-in slide-in-from-top-4">
          <Check className="w-4 h-4" />
          <span>Listing updated successfully! Redirecting...</span>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-[#EFE8DE] space-y-4 animate-in zoom-in-95">
            <div className="w-12 h-12 rounded-2xl bg-[#FEF2F2] text-[#DC2626] flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-heading font-bold text-lg text-[#1F2937]">Delete this listing?</h3>
              <p className="text-xs text-[#78716C] mt-1 leading-relaxed">
                This action cannot be undone. Your property will be permanently removed from KumbhNivas search results, wishlist saves, and the map.
              </p>
            </div>

            <div className="pt-3 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                disabled={isDeleting}
                className="px-5 py-2.5 rounded-full border border-[#EFE8DE] text-xs font-bold text-[#57534E] hover:bg-[#FAF6F0] transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={isDeleting}
                className="px-5 py-2.5 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5"
              >
                {isDeleting ? 'Deleting...' : 'Yes, Delete Listing'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        
        {/* Top bar */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1.5 text-xs font-bold text-[#78716C] hover:text-[#1F2937]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to stay</span>
          </button>

          <div className="flex items-center gap-2">
            <Link
              to={`/stay/${id}`}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-[#EFE8DE] text-xs font-bold text-[#57534E] hover:text-[#1F2937] shadow-2xs"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Preview</span>
            </Link>
            <button
              type="button"
              onClick={() => setShowDeleteModal(true)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#FEF2F2] border border-[#FCA5A5]/60 text-xs font-bold text-[#DC2626] hover:bg-[#FEE2E2] shadow-2xs transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Stay</span>
            </button>
          </div>
        </div>

        {/* Header & Verification Badge */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-heading font-bold text-2xl sm:text-3xl text-[#1F2937]">
              Edit Listing
            </h1>
            <p className="text-xs text-[#78716C] mt-1">
              Update pricing, photos, amenities, capacity, and Kumbh guidance for your stay.
            </p>
          </div>

          {/* Verification Badge */}
          <div className="shrink-0">
            {property?.verificationStatus === 'verified' ? (
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold shadow-xs">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Verified Stay</span>
              </div>
            ) : property?.verificationStatus === 'rejected' ? (
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-50 border border-red-200 text-red-800 text-xs font-bold shadow-xs">
                <ShieldAlert className="w-4 h-4 text-red-600" />
                <span>Verification Needs Action</span>
              </div>
            ) : (
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold shadow-xs">
                <Clock className="w-4 h-4 text-amber-600" />
                <span>Pending Verification</span>
              </div>
            )}
          </div>
        </div>

        {/* Verification Status Details Notice */}
        {property?.verificationStatus === 'pending' && (
          <div className="p-4 bg-[#FDF8F3] border border-[#F0D5C2] rounded-2xl flex items-start gap-3">
            <Clock className="w-5 h-5 text-[#C85A17] shrink-0 mt-0.5" />
            <div className="text-xs space-y-1">
              <p className="font-bold text-[#9A3B05]">
                Listing Under Trust & Safety Review
              </p>
              <p className="text-[#78716C] leading-relaxed">
                Our Nashik ground moderation team is currently reviewing your uploaded photos and host credentials. Once confirmed authentic, the official Verified badge will activate automatically.
              </p>
            </div>
          </div>
        )}

        {property?.verificationStatus === 'rejected' && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-2xl flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div className="text-xs space-y-1">
              <p className="font-bold text-red-800">
                Verification Action Required: {property.verificationInfo?.rejectionReason || 'Please upload clear photos of your actual premises.'}
              </p>
              <p className="text-red-700 leading-relaxed">
                Please update your photographs with genuine images showing the bedrooms, bathrooms, and entrance to qualify for verification.
              </p>
            </div>
          </div>
        )}

        {errorMessage && (
          <div className="bg-[#FEF2F2] border border-[#FCA5A5] rounded-2xl p-4 text-xs font-medium text-[#DC2626] flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-6">
          
          {/* Section 1: Basic Information */}
          <div className="bg-white border border-[#EFE8DE] rounded-3xl p-6 shadow-xs space-y-4">
            <h2 className="font-heading font-bold text-base text-[#1F2937]">Basic Information</h2>
            
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-[#1F2937] mb-1">
                  Property Title / Name *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-[#EFE8DE] text-xs focus:border-[#C85A17] focus:ring-1 focus:ring-[#C85A17] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1F2937] mb-1">
                  Short Tagline
                </label>
                <input
                  type="text"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-[#EFE8DE] text-xs focus:border-[#C85A17] focus:ring-1 focus:ring-[#C85A17] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1F2937] mb-1">
                  Detailed Description *
                </label>
                <textarea
                  required
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-[#EFE8DE] text-xs focus:border-[#C85A17] focus:ring-1 focus:ring-[#C85A17] outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#1F2937] mb-1">
                    Accommodation Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as AccommodationCategory)}
                    className="w-full px-4 py-2.5 rounded-2xl border border-[#EFE8DE] text-xs focus:border-[#C85A17] focus:ring-1 focus:ring-[#C85A17] outline-none bg-white"
                  >
                    <option value="guest-houses">Guest House</option>
                    <option value="homes">Entire Home / Apartment</option>
                    <option value="dharamsala">Dharamsala / Ashram</option>
                    <option value="cottages">Lakeside Cottage / Tent</option>
                    <option value="heritage">Heritage Wada Suite</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1F2937] mb-1">
                    Property Type Label
                  </label>
                  <input
                    type="text"
                    value={propertyType}
                    onChange={(e) => setPropertyType(e.target.value)}
                    placeholder="e.g. 2BHK Flat, Luxury Villa, Heritage Wada"
                    className="w-full px-4 py-2.5 rounded-2xl border border-[#EFE8DE] text-xs focus:border-[#C85A17] focus:ring-1 focus:ring-[#C85A17] outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Location Details */}
          <div className="bg-white border border-[#EFE8DE] rounded-3xl p-6 shadow-xs space-y-4">
            <h2 className="font-heading font-bold text-base text-[#1F2937]">Location in Nashik</h2>
            
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#1F2937] mb-1">
                    Neighborhood / Area *
                  </label>
                  <select
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl border border-[#EFE8DE] text-xs focus:border-[#C85A17] focus:ring-1 focus:ring-[#C85A17] outline-none bg-white"
                  >
                    {NASHIK_DESTINATIONS.map(d => (
                      <option key={d.id} value={d.name}>{d.name}</option>
                    ))}
                    <option value="Gangapur Road">Gangapur Road</option>
                    <option value="College Road">College Road</option>
                    <option value="Indira Nagar">Indira Nagar</option>
                    <option value="Nashik Road">Nashik Road</option>
                    <option value="Govind Nagar">Govind Nagar</option>
                    <option value="Old Nashik">Old Nashik</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1F2937] mb-1">
                    Proximity to Ghats / Landmark
                  </label>
                  <input
                    type="text"
                    value={distanceToGhats}
                    onChange={(e) => setDistanceToGhats(e.target.value)}
                    placeholder="e.g. 400m to Ramkund Ghat"
                    className="w-full px-4 py-2.5 rounded-2xl border border-[#EFE8DE] text-xs focus:border-[#C85A17] focus:ring-1 focus:ring-[#C85A17] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#1F2937] mb-1">
                    Full Street Address *
                  </label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Street name, landmark, Nashik"
                    className="w-full px-4 py-2.5 rounded-2xl border border-[#EFE8DE] text-xs focus:border-[#C85A17] focus:ring-1 focus:ring-[#C85A17] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1F2937] mb-1">
                    Contact Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={contactNumber}
                    onChange={(e) => setContactNumber(e.target.value)}
                    placeholder="+91 98234 56789"
                    className="w-full px-4 py-2.5 rounded-2xl border border-[#EFE8DE] text-xs focus:border-[#C85A17] focus:ring-1 focus:ring-[#C85A17] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1F2937] mb-1">
                  Google Maps Location Link / Coordinates
                </label>
                <input
                  type="text"
                  value={googleMapsUrl}
                  onChange={(e) => setGoogleMapsUrl(e.target.value)}
                  placeholder="e.g. https://maps.google.com/?q=20.0062,73.7938"
                  className="w-full px-4 py-2.5 rounded-2xl border border-[#EFE8DE] text-xs focus:border-[#C85A17] focus:ring-1 focus:ring-[#C85A17] outline-none"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="editApproxLoc"
                  checked={isApproximateLocation}
                  onChange={(e) => setIsApproximateLocation(e.target.checked)}
                  className="rounded text-[#C85A17] focus:ring-[#C85A17] h-4 w-4"
                />
                <label htmlFor="editApproxLoc" className="text-xs text-[#57534E] cursor-pointer">
                  Show approximate location on public map (Exact address shared upon confirmed booking)
                </label>
              </div>
            </div>
          </div>

          {/* Section 3: Pricing & Capacity */}
          <div className="bg-white border border-[#EFE8DE] rounded-3xl p-6 shadow-xs space-y-4">
            <h2 className="font-heading font-bold text-base text-[#1F2937]">Pricing, Capacity & Timings</h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-2">
              <div>
                <label className="block text-xs font-bold text-[#1F2937] mb-1">
                  Check-in Time
                </label>
                <input
                  type="text"
                  value={checkInTime}
                  onChange={(e) => setCheckInTime(e.target.value)}
                  placeholder="e.g. 12:00 PM"
                  className="w-full px-4 py-2.5 rounded-2xl border border-[#EFE8DE] text-xs focus:border-[#C85A17] focus:ring-1 focus:ring-[#C85A17] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1F2937] mb-1">
                  Check-out Time
                </label>
                <input
                  type="text"
                  value={checkOutTime}
                  onChange={(e) => setCheckOutTime(e.target.value)}
                  placeholder="e.g. 10:00 AM"
                  className="w-full px-4 py-2.5 rounded-2xl border border-[#EFE8DE] text-xs focus:border-[#C85A17] focus:ring-1 focus:ring-[#C85A17] outline-none"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#1F2937] mb-1">
                  Price / Night (₹) *
                </label>
                <input
                  type="number"
                  min={100}
                  required
                  value={pricePerNight}
                  onChange={(e) => setPricePerNight(Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-2xl border border-[#EFE8DE] text-xs focus:border-[#C85A17] focus:ring-1 focus:ring-[#C85A17] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1F2937] mb-1">
                  Cleaning Fee (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={cleaningFee}
                  onChange={(e) => setCleaningFee(Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-2xl border border-[#EFE8DE] text-xs focus:border-[#C85A17] focus:ring-1 focus:ring-[#C85A17] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1F2937] mb-1">
                  Max Guests *
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={guestCapacity}
                  onChange={(e) => setGuestCapacity(Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-2xl border border-[#EFE8DE] text-xs focus:border-[#C85A17] focus:ring-1 focus:ring-[#C85A17] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1F2937] mb-1">
                  Bedrooms
                </label>
                <input
                  type="number"
                  min={1}
                  value={bedrooms}
                  onChange={(e) => setBedrooms(Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-2xl border border-[#EFE8DE] text-xs focus:border-[#C85A17] focus:ring-1 focus:ring-[#C85A17] outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div>
                <label className="block text-xs font-bold text-[#1F2937] mb-1">
                  Total Beds
                </label>
                <input
                  type="number"
                  min={1}
                  value={beds}
                  onChange={(e) => setBeds(Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-2xl border border-[#EFE8DE] text-xs focus:border-[#C85A17] focus:ring-1 focus:ring-[#C85A17] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1F2937] mb-1">
                  Bathrooms
                </label>
                <input
                  type="number"
                  min={1}
                  value={bathrooms}
                  onChange={(e) => setBathrooms(Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-2xl border border-[#EFE8DE] text-xs focus:border-[#C85A17] focus:ring-1 focus:ring-[#C85A17] outline-none"
                />
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer text-xs text-[#57534E]">
                <input
                  type="checkbox"
                  checked={isInstantBook}
                  onChange={(e) => setIsInstantBook(e.target.checked)}
                  className="rounded text-[#C85A17] focus:ring-[#C85A17] h-4 w-4"
                />
                <span>Instant Booking Enabled (No prior host approval needed)</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer text-xs text-[#57534E]">
                <input
                  type="checkbox"
                  checked={isFreeCancellation}
                  onChange={(e) => setIsFreeCancellation(e.target.checked)}
                  className="rounded text-[#C85A17] focus:ring-[#C85A17] h-4 w-4"
                />
                <span>Free Cancellation Up to 48 Hours Before Check-in</span>
              </label>
            </div>
          </div>

          {/* Section 4: Images (Direct Multi-Upload & Reordering) */}
          <div className="bg-white border border-[#EFE8DE] rounded-3xl p-6 shadow-xs space-y-4">
            <PropertyImageUploader
              images={imageItems}
              onChange={setImageItems}
              maxFiles={12}
            />
          </div>

          {/* Section 5: Amenities */}
          <div className="bg-white border border-[#EFE8DE] rounded-3xl p-6 shadow-xs space-y-4">
            <h2 className="font-heading font-bold text-base text-[#1F2937]">Amenities & Facilities</h2>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {AMENITIES_LIST.map((amenity) => {
                const isSelected = selectedAmenities.includes(amenity.id);
                return (
                  <button
                    key={amenity.id}
                    type="button"
                    onClick={() => toggleAmenity(amenity.id)}
                    className={`flex items-center gap-2 p-3 rounded-2xl text-left text-xs font-semibold border transition-all ${
                      isSelected
                        ? 'border-[#C85A17] bg-[#FAF3EA] text-[#C85A17]'
                        : 'border-[#EFE8DE] bg-[#FAF6F0] text-[#57534E] hover:border-[#D5CABE]'
                    }`}
                  >
                    <div className={`w-4 h-4 rounded-md flex items-center justify-center border ${
                      isSelected ? 'bg-[#C85A17] border-[#C85A17] text-white' : 'border-[#D5CABE] bg-white'
                    }`}>
                      {isSelected && <Check className="w-3 h-3" />}
                    </div>
                    <span className="truncate">{amenity.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 6: House Rules & Guidance */}
          <div className="bg-white border border-[#EFE8DE] rounded-3xl p-6 shadow-xs space-y-4">
            <h2 className="font-heading font-bold text-base text-[#1F2937]">House Rules & Kumbh Guidance</h2>
            
            {/* Rules */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-[#1F2937]">
                House Rules
              </label>
              <div className="space-y-2">
                {houseRules.map((rule, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#FAF6F0] border border-[#EFE8DE] text-xs">
                    <span className="text-[#57534E]">{rule}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveRule(idx)}
                      className="text-[#78716C] hover:text-[#DC2626]"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  value={newRule}
                  onChange={(e) => setNewRule(e.target.value)}
                  placeholder="e.g. Pure vegetarian premises, No smoking"
                  className="flex-1 px-4 py-2 rounded-2xl border border-[#EFE8DE] text-xs outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddRule}
                  className="px-3.5 py-2 bg-[#FAF6F0] hover:bg-[#F5EFE6] border border-[#EFE8DE] rounded-2xl text-xs font-bold text-[#1F2937]"
                >
                  Add Rule
                </button>
              </div>
            </div>

            {/* Guidelines */}
            <div className="space-y-2 pt-4 border-t border-[#F5EFE6]">
              <label className="block text-xs font-bold text-[#1F2937]">
                Kumbh Mela & Pilgrim Tips
              </label>
              <div className="space-y-2">
                {kumbhGuidelines.map((g, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#FAF3EA] border border-[#F6D8A8] text-xs">
                    <span className="text-[#78350F]">{g}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveGuideline(idx)}
                      className="text-[#78716C] hover:text-[#DC2626]"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  value={newGuideline}
                  onChange={(e) => setNewGuideline(e.target.value)}
                  placeholder="e.g. 5-min walk to Ramkund Shahi Snan procession route"
                  className="flex-1 px-4 py-2 rounded-2xl border border-[#EFE8DE] text-xs outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddGuideline}
                  className="px-3.5 py-2 bg-[#FAF3EA] hover:bg-[#F6D8A8] border border-[#F6D8A8] rounded-2xl text-xs font-bold text-[#C85A17]"
                >
                  Add Tip
                </button>
              </div>
            </div>

          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-6 py-3 rounded-full border border-[#EFE8DE] bg-white hover:bg-[#FAF6F0] text-xs font-bold text-[#57534E] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-8 py-3 rounded-full bg-[#C85A17] hover:bg-[#B34D10] text-white text-xs font-bold transition-all shadow-xs flex items-center gap-2"
            >
              {isSaving ? 'Saving Changes...' : 'Save & Publish Updates'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
