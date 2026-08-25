import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  Star, 
  MapPin, 
  Heart, 
  Share2, 
  ShieldCheck, 
  ShieldAlert,
  Clock,
  Sparkles, 
  Calendar, 
  Users, 
  UtensilsCrossed, 
  Bus, 
  Flame, 
  Zap, 
  Wifi, 
  Wind, 
  Waves, 
  Lock, 
  Footprints, 
  Car, 
  Cross, 
  Soup, 
  Compass, 
  AlertTriangle, 
  ChevronRight, 
  Check, 
  MessageSquare,
  EyeOff,
  Edit,
  Trash2
} from 'lucide-react';
import { api } from '../services/api';
import { Property, Review } from '../types';
import { useStays } from '../context/StayContext';
import { useAuth } from '../context/AuthContext';
import { InteractiveMap } from '../components/InteractiveMap';
import { ReportListingModal } from '../components/ReportListingModal';
import { AMENITIES_LIST } from '../data/seedData';
import { SafeImage } from '../components/SafeImage';

export const PropertyDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isWishlisted, toggleWishlist, formatCurrency, checkInDate, setCheckInDate, checkOutDate, setCheckOutDate, guestsCount, setGuestsCount, refreshProperties } = useStays();
  const { user, isAuthenticated, openAuthModal, requireAuth } = useAuth();

  const [property, setProperty] = useState<Property | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0);
  const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [newReviewComment, setNewReviewComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  useEffect(() => {
    async function loadProperty() {
      if (!id) return;
      setIsLoading(true);
      try {
        const data = await api.getProperty(id);
        if (data.success && data.property) {
          setProperty(data.property);
          setReviews(data.reviews || []);
        }
      } catch (err) {
        console.error('Failed to load property', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadProperty();
  }, [id]);

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12 animate-pulse space-y-6">
        <div className="h-8 bg-[#EFE8DE] rounded-md w-2/3" />
        <div className="h-96 bg-[#EFE8DE] rounded-3xl" />
        <div className="grid grid-cols-3 gap-6">
          <div className="col-span-2 h-64 bg-[#EFE8DE] rounded-2xl" />
          <div className="h-64 bg-[#EFE8DE] rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="max-w-md mx-auto text-center py-20 px-4">
        <h2 className="font-heading font-bold text-xl text-[#1F2937]">Property not found</h2>
        <p className="text-xs text-[#78716C] mt-2">The accommodation you are looking for may have been updated.</p>
        <button
          onClick={() => navigate('/explore')}
          className="mt-4 px-5 py-2.5 bg-[#C85A17] text-white rounded-full text-xs font-bold"
        >
          Back to Stays
        </button>
      </div>
    );
  }

  // Calculate nights & pricing
  const start = new Date(checkInDate);
  const end = new Date(checkOutDate);
  const diffTime = Math.abs(end.getTime() - start.getTime());
  const nights = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

  const baseTotal = property.pricePerNight * nights;
  const cleaningFee = property.cleaningFee || 350;
  const serviceFee = Math.round(baseTotal * property.serviceFeeRate);
  const taxes = Math.round((baseTotal + cleaningFee + serviceFee) * 0.05);
  const grandTotal = baseTotal + cleaningFee + serviceFee + taxes;

  const isSaved = isWishlisted(property.id);

  const getAmenityIcon = (iconName: string) => {
    switch (iconName) {
      case 'UtensilsCrossed': return UtensilsCrossed;
      case 'Bus': return Bus;
      case 'Flame': return Flame;
      case 'Zap': return Zap;
      case 'Wifi': return Wifi;
      case 'Wind': return Wind;
      case 'Waves': return Waves;
      case 'Lock': return Lock;
      case 'Footprints': return Footprints;
      case 'Car': return Car;
      case 'Cross': return Cross;
      case 'Soup': return Soup;
      case 'Compass': return Compass;
      default: return Sparkles;
    }
  };

  const handleBookNow = () => {
    navigate(`/book/${property.id}`);
  };

  const handleContactHost = () => {
    const isAuthed = requireAuth({
      type: 'MESSAGE',
      payload: { propertyId: property.id },
      onResume: () => navigate('/messages'),
      message: `Log in to message host ${property.host.name}`
    });
    if (isAuthed) {
      navigate('/messages');
    }
  };

  const handleToggleWishlist = () => {
    const isAuthed = requireAuth({
      type: 'WISHLIST',
      payload: { propertyId: property.id },
      onResume: () => toggleWishlist(property.id),
      message: `Log in to save "${property.title}" to your wishlist`
    });
    if (isAuthed) {
      toggleWishlist(property.id);
    }
  };

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewComment.trim()) return;

    const isAuthed = requireAuth({
      type: 'CUSTOM',
      message: 'Log in to publish your verified pilgrim review'
    });
    if (!isAuthed) return;

    setIsSubmittingReview(true);
    try {
      const res = await api.submitReview({
        propertyId: property.id,
        rating: newReviewRating,
        categories: { cleanliness: 5, location: 5, communication: 5, value: 5, sanctity: 5 },
        comment: newReviewComment
      });
      if (res.success) {
        setReviews(prev => [res.review, ...prev]);
        setNewReviewComment('');
        setProperty(p => p ? { ...p, rating: res.updatedRating, reviewCount: p.reviewCount + 1 } : null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const isOwner = Boolean(user && property && (property.ownerId === user.id || property.host?.id === user.id));

  const handleDeleteListing = async () => {
    if (!property) return;
    setIsDeleting(true);
    try {
      const res = await api.deleteProperty(property.id);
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

  return (
    <div id="property-detail-page" className="min-h-screen pb-28 lg:pb-16 bg-[#FAF9F6]">
      
      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-[#EFE8DE] space-y-4 animate-in zoom-in-95">
            <div className="w-12 h-12 rounded-2xl bg-[#FEF2F2] text-[#DC2626] flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-heading font-bold text-lg text-[#1F2937]">Delete this stay listing?</h3>
              <p className="text-xs text-[#78716C] mt-1 leading-relaxed">
                This action cannot be undone. Your accommodation "{property.title}" will be permanently removed from KumbhNivas.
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
                id="btn-confirm-delete-stay"
                onClick={handleDeleteListing}
                disabled={isDeleting}
                className="px-5 py-2.5 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5"
              >
                {isDeleting ? 'Deleting...' : 'Yes, Delete Listing'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        
        {/* Owner Management Banner */}
        {isOwner && (
          <div id="owner-management-banner" className="bg-[#FAF3EA] border border-[#F6D8A8] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#C85A17] text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs">
                HOST
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-[#1F2937]">You own this property listing</h4>
                <p className="text-[11px] text-[#78350F]">Only you have authorization to modify or remove this accommodation.</p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Link
                id="btn-owner-edit-stay"
                to={`/host/edit/${property.id}`}
                className="px-4 py-2 bg-[#C85A17] hover:bg-[#B34D10] text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5"
              >
                <Edit className="w-3.5 h-3.5" />
                <span>Edit Listing</span>
              </Link>
              <button
                id="btn-owner-delete-stay"
                onClick={() => setShowDeleteModal(true)}
                className="px-4 py-2 bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FCA5A5]/60 text-[#DC2626] text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        )}

        {/* Top Breadcrumb & Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-1.5 text-[#78716C]">
            <Link to="/" className="hover:text-[#1F2937]">KumbhNivas</Link>
            <ChevronRight className="w-3 h-3" />
            <Link to="/explore" className="hover:text-[#1F2937]">{property.city}</Link>
            <ChevronRight className="w-3 h-3" />
            <span className="font-semibold text-[#1F2937] truncate max-w-xs">{property.area}</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                if (navigator.share) {
                  navigator.share({ title: property.title, url: window.location.href });
                } else {
                  navigator.clipboard.writeText(window.location.href);
                }
              }}
              className="flex items-center gap-1.5 text-[#57534E] hover:text-[#1F2937] font-semibold"
            >
              <Share2 className="w-4 h-4" />
              <span>Share</span>
            </button>

            <button
              onClick={handleToggleWishlist}
              className="flex items-center gap-1.5 text-[#57534E] hover:text-[#1F2937] font-semibold"
            >
              <Heart className={`w-4 h-4 ${isSaved ? 'text-[#DC2626] fill-[#DC2626]' : ''}`} />
              <span>{isSaved ? 'Saved' : 'Save'}</span>
            </button>
          </div>
        </div>

        {/* Title & Key Highlights */}
        <div>
          <h1 className="font-heading font-bold text-2xl sm:text-3xl text-[#1F2937] leading-tight">
            {property.title}
          </h1>
          <p className="text-xs sm:text-sm text-[#78716C] mt-1">{property.tagline}</p>
          
          <div className="flex flex-wrap items-center gap-3 sm:gap-4 mt-2.5 text-xs text-[#57534E]">
            <div className="flex items-center gap-1 font-bold text-[#1F2937]">
              <Star className="w-4 h-4 text-[#F59E0B] fill-[#F59E0B]" />
              <span>{property.rating.toFixed(2)}</span>
              <span className="text-[#78716C] font-normal">({property.reviewCount} verified reviews)</span>
            </div>
            <span>•</span>
            <div className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#B85014]" />
              <span className="font-semibold text-[#1F2937]">{property.distanceToGhats}</span>
            </div>
            <span>•</span>
            <span className="text-[#78716C]">{property.area}, {property.city}</span>
          </div>
        </div>

        {/* Photography Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 sm:gap-3 rounded-2xl overflow-hidden shadow-xs border border-[#E7E1D8]">
          <div className="sm:col-span-2 aspect-[4/3] sm:aspect-auto sm:h-96 relative group cursor-pointer" onClick={() => setIsPhotoModalOpen(true)}>
            <SafeImage
              src={property.images[0]}
              alt={property.title}
              className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
              fallbackText={property.title}
            />
          </div>
          <div className="hidden sm:grid col-span-2 grid-cols-2 gap-2 sm:gap-3 h-96">
            {property.images.slice(1, 5).map((img, idx) => (
              <div key={idx} className="relative group cursor-pointer overflow-hidden rounded-lg" onClick={() => setIsPhotoModalOpen(true)}>
                <SafeImage
                  src={img}
                  alt={`${property.title} photo ${idx + 2}`}
                  className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                  fallbackText={`Photo ${idx + 2}`}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Main Content Layout (2 Columns) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-2">
          
          {/* Left Column (Details) */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* Host Overview & Verification Card */}
            <div className="p-5 bg-white border border-[#E7E1D8] rounded-2xl shadow-2xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3.5">
                  <SafeImage
                    src={property.host.avatar}
                    alt={property.host.name}
                    className="w-12 h-12 rounded-full object-cover border-2 border-[#FAF5F0]"
                    fallbackText={property.host.name}
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-heading font-bold text-base text-[#1F2937]">Hosted by {property.host.name}</h3>
                      {property.verificationStatus === 'verified' || property.host?.isVerified ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Verified Stay</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                          <Clock className="w-3.5 h-3.5 text-amber-600" />
                          <span>Verification in Progress</span>
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-[#78716C] mt-0.5">
                      {property.host.isSuperhost && (
                        <span className="font-semibold text-[#B85014]">Superhost</span>
                      )}
                      <span>•</span>
                      <span>Host since {property.host.joinedYear}</span>
                      <span>•</span>
                      <span>Responds {property.host.responseTime}</span>
                    </div>
                  </div>
                </div>

                <button
                  id="btn-contact-host-chat"
                  onClick={handleContactHost}
                  className="hidden sm:flex items-center gap-1.5 px-4 py-2 border border-[#E7E1D8] hover:bg-[#FAF5F0] text-xs font-bold text-[#1F2937] rounded-xl transition-colors cursor-pointer"
                  title="Chat directly through KumbhNivas in-app messaging"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-[#B85014]" />
                  <span>Message Host</span>
                </button>
              </div>

              {/* Admin Privileged Host Details */}
              {user?.role === 'admin' && (
                <div className="p-3 bg-purple-50 border border-purple-200 rounded-xl text-xs text-purple-900 space-y-1">
                  <span className="font-bold block text-purple-950 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-purple-700" />
                    Admin View (Confidential Host Contact):
                  </span>
                  <div className="flex flex-wrap gap-4 text-[11px] text-purple-800">
                    <span>Phone: <strong>{property.contactNumber || property.host?.phone || 'Not provided'}</strong></span>
                    <span>Email: <strong>{property.host?.email || 'Not provided'}</strong></span>
                    <span>Owner ID: <strong>{property.ownerId || property.createdBy || property.host?.id || 'N/A'}</strong></span>
                  </div>
                </div>
              )}

              {/* Trust & Safety Checklist */}
              <div className="pt-3 border-t border-[#F5EFE6] grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[11px] text-[#57534E]">
                <div className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Host ID & Phone Confirmed</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Authentic Stay Photos</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>Sattvic Guidelines Compliant</span>
                </div>
              </div>
            </div>

            {/* Room specs */}
            <div className="flex items-center gap-4 text-xs font-semibold text-[#57534E] py-3 border-y border-[#E7E1D8]">
              <span>{property.guestCapacity} Guests</span>
              <span>•</span>
              <span>{property.bedrooms} Bedrooms</span>
              <span>•</span>
              <span>{property.beds} Beds</span>
              <span>•</span>
              <span>{property.bathrooms} Bathrooms</span>
            </div>

            {/* Property Description */}
            <div className="space-y-3">
              <h2 className="font-heading font-bold text-lg text-[#1F2937]">About this Nashik stay</h2>
              <p className="text-xs sm:text-sm text-[#44403C] leading-relaxed whitespace-pre-line">
                {property.description}
              </p>
            </div>

            {/* Kumbh Special Pilgrimage Highlights */}
            {property.kumbhGuidelines && property.kumbhGuidelines.length > 0 && (
              <div className="p-5 bg-[#FAF5F0] border border-[#E7E1D8] rounded-2xl space-y-3">
                <h3 className="font-heading font-bold text-sm text-[#7C2D12] flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#B85014]" />
                  <span>Kumbh & Pilgrim Amenities</span>
                </h3>
                <ul className="space-y-2">
                  {property.kumbhGuidelines.map((g, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-[#57534E]">
                      <Check className="w-3.5 h-3.5 text-[#B85014] shrink-0 mt-0.5" />
                      <span>{g}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Amenities Grid */}
            <div className="space-y-4">
              <h2 className="font-heading font-bold text-lg text-[#1F2937]">What this place offers</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {property.amenities.map((aId) => {
                  const am = AMENITIES_LIST.find(a => a.id === aId);
                  if (!am) return null;
                  const Icon = getAmenityIcon(am.iconName);

                  return (
                    <div key={aId} className="flex items-center gap-3 p-3 bg-white border border-[#E7E1D8] rounded-xl">
                      <div className="p-2 bg-[#FAF5F0] text-[#B85014] rounded-lg">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-[#1F2937]">{am.name}</p>
                        {am.description && (
                          <p className="text-[10px] text-[#78716C] line-clamp-1">{am.description}</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* House Rules */}
            <div className="space-y-3 pt-4 border-t border-[#E7E1D8]">
              <h2 className="font-heading font-bold text-lg text-[#1F2937]">House Rules & Guidelines</h2>
              <div className="space-y-2">
                {property.houseRules.map((rule, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-xs text-[#57534E]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#B85014] mt-1.5 shrink-0" />
                    <span>{rule}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Map & Location */}
            <div className="space-y-3 pt-4 border-t border-[#E7E1D8]">
              <h2 className="font-heading font-bold text-lg text-[#1F2937]">Where you will stay</h2>
              <p className="text-xs text-[#78716C]">
                {property.address} • <strong className="text-[#1F2937]">{property.distanceToGhats}</strong>
              </p>
              
              <InteractiveMap
                properties={[property]}
                center={[property.lat, property.lng]}
                zoom={14}
                heightClass="h-72"
                singlePropertyMode={true}
              />
            </div>

            {/* Reviews Section */}
            <div className="space-y-5 pt-4 border-t border-[#E7E1D8]">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-heading font-bold text-lg text-[#1F2937] flex items-center gap-2">
                    <Star className="w-5 h-5 text-[#F59E0B] fill-[#F59E0B]" />
                    <span>{property.rating.toFixed(2)} • {reviews.length} Verified Reviews</span>
                  </h2>
                </div>
              </div>

              {/* Review List */}
              <div className="space-y-4">
                {reviews.map((rev) => (
                  <div key={rev.id} className="p-4 bg-white border border-[#E7E1D8] rounded-2xl space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={rev.guestAvatar}
                          alt={rev.guestName}
                          className="w-9 h-9 rounded-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                        <div>
                          <p className="text-xs font-bold text-[#1F2937]">{rev.guestName}</p>
                          <p className="text-[10px] text-[#78716C]">{rev.guestLocation || 'Guest'} • {rev.createdAt}</p>
                        </div>
                      </div>
                      <div className="flex items-center text-xs font-bold text-[#F59E0B]">
                        {'★'.repeat(rev.rating)}
                      </div>
                    </div>
                    <p className="text-xs text-[#57534E] leading-relaxed">
                      {rev.comment}
                    </p>
                  </div>
                ))}
              </div>

              {/* Leave Review Form */}
              <form onSubmit={handleAddReview} className="p-5 bg-white border border-[#E7E1D8] rounded-2xl space-y-3">
                <h3 className="font-heading font-bold text-sm text-[#1F2937]">Leave a Verified Guest Review</h3>
                <div>
                  <label className="block text-xs font-semibold text-[#57534E] mb-1">Your Rating</label>
                  <div className="flex gap-2">
                    {[5, 4, 3, 2, 1].map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setNewReviewRating(r)}
                        className={`px-3 py-1 text-xs font-bold rounded-lg border ${
                          newReviewRating === r ? 'bg-[#B85014] text-white border-[#B85014]' : 'bg-[#FAF9F6] text-[#57534E] border-[#E7E1D8]'
                        }`}
                      >
                        {r} ★
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#57534E] mb-1">Your Experience</label>
                  <textarea
                    rows={3}
                    required
                    value={newReviewComment}
                    onChange={(e) => setNewReviewComment(e.target.value)}
                    placeholder="Share helpful details about cleanliness, ghat or vineyard accessibility, host warmth..."
                    className="w-full p-3 bg-[#FAF9F6] border border-[#E7E1D8] rounded-xl text-xs outline-none focus:border-[#1F2937]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSubmittingReview}
                  className="px-5 py-2 bg-[#1F2937] hover:bg-black text-white text-xs font-bold rounded-xl transition-colors"
                >
                  {isSubmittingReview ? 'Submitting...' : 'Post Review'}
                </button>
              </form>

            </div>

            {/* Report Listing */}
            <div className="pt-2">
              <button
                onClick={() => setIsReportModalOpen(true)}
                className="flex items-center gap-1.5 text-xs text-[#78716C] hover:text-[#DC2626] underline"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Report this listing</span>
              </button>
            </div>

          </div>

          {/* Right Column (Desktop Sticky Reservation Box) */}
          <div className="hidden lg:block lg:col-span-4 sticky top-24">
            <div className="bg-white border border-[#E7E1D8] rounded-2xl p-6 shadow-xs space-y-5">
              
              {/* Pricing Header */}
              <div className="flex items-baseline justify-between">
                <div>
                  <span className="text-2xl font-bold text-[#1F2937]">{formatCurrency(property.pricePerNight)}</span>
                  <span className="text-xs text-[#78716C]"> / night</span>
                </div>
                <div className="flex items-center gap-1 text-xs font-bold text-[#1F2937]">
                  <Star className="w-3.5 h-3.5 text-[#F59E0B] fill-[#F59E0B]" />
                  <span>{property.rating.toFixed(1)}</span>
                </div>
              </div>

              {/* Date & Guest Inputs */}
              <div className="border border-[#E7E1D8] rounded-xl overflow-hidden divide-y divide-[#E7E1D8] text-xs">
                <div className="grid grid-cols-2 divide-x divide-[#E7E1D8] p-2.5 bg-[#FAF9F6]">
                  <div>
                    <label className="block text-[10px] font-bold text-[#78716C] uppercase">CHECK-IN</label>
                    <input
                      type="date"
                      value={checkInDate}
                      onChange={(e) => setCheckInDate(e.target.value)}
                      className="bg-transparent font-semibold text-[#1F2937] outline-none w-full cursor-pointer"
                    />
                  </div>
                  <div className="pl-2.5">
                    <label className="block text-[10px] font-bold text-[#78716C] uppercase">CHECK-OUT</label>
                    <input
                      type="date"
                      value={checkOutDate}
                      onChange={(e) => setCheckOutDate(e.target.value)}
                      className="bg-transparent font-semibold text-[#1F2937] outline-none w-full cursor-pointer"
                    />
                  </div>
                </div>

                <div className="p-2.5 bg-[#FAF9F6] flex items-center justify-between">
                  <div>
                    <label className="block text-[10px] font-bold text-[#78716C] uppercase">GUESTS</label>
                    <span className="font-semibold text-[#1F2937]">
                      {guestsCount.adults + guestsCount.children} Guests
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-xs font-bold">
                    <button
                      type="button"
                      disabled={guestsCount.adults <= 1}
                      onClick={() => setGuestsCount(g => ({ ...g, adults: Math.max(1, g.adults - 1) }))}
                      className="w-6 h-6 rounded-lg border border-[#D6D3D1] flex items-center justify-center disabled:opacity-40"
                    >
                      -
                    </button>
                    <span className="w-4 text-center">{guestsCount.adults}</span>
                    <button
                      type="button"
                      disabled={guestsCount.adults >= property.guestCapacity}
                      onClick={() => setGuestsCount(g => ({ ...g, adults: g.adults + 1 }))}
                      className="w-6 h-6 rounded-lg border border-[#D6D3D1] flex items-center justify-center"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              {/* Reserve CTA */}
              <button
                id="btn-reserve-desktop"
                onClick={handleBookNow}
                className="w-full py-3 bg-[#B85014] hover:bg-[#963E0B] text-white rounded-xl font-bold text-sm shadow-xs transition-transform active:scale-98"
              >
                {property.isInstantBook ? 'Instant Reserve' : 'Request to Book'}
              </button>

              <p className="text-center text-[11px] text-[#78716C]">
                No charge until host confirmation
              </p>

              {/* Transparent Price Breakdown */}
              <div className="space-y-2 pt-3 border-t border-[#E7E1D8] text-xs text-[#57534E]">
                <div className="flex justify-between">
                  <span>{formatCurrency(property.pricePerNight)} × {nights} nights</span>
                  <span>{formatCurrency(baseTotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Cleaning & sanitization</span>
                  <span>{formatCurrency(cleaningFee)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Nashik hospitality service fee</span>
                  <span>{formatCurrency(serviceFee)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Taxes (GST 5%)</span>
                  <span>{formatCurrency(taxes)}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#E7E1D8] font-bold text-sm text-[#1F2937]">
                  <span>Total (INR)</span>
                  <span>{formatCurrency(grandTotal)}</span>
                </div>
              </div>

            </div>
          </div>

        </div>

      </div>

      {/* Mobile Sticky Booking Bottom Bar */}
      <div 
        id="mobile-sticky-booking-bar"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-[#E7E1D8] px-4 py-3 pb-[env(safe-area-inset-bottom)] shadow-lg flex items-center justify-between"
      >
        <div>
          <div className="flex items-baseline gap-1">
            <span className="text-base font-bold text-[#1F2937]">{formatCurrency(property.pricePerNight)}</span>
            <span className="text-xs text-[#78716C]">/ night</span>
          </div>
          <div className="flex items-center gap-1 text-[11px] font-semibold text-[#1F2937]">
            <Star className="w-3 h-3 text-[#F59E0B] fill-[#F59E0B]" />
            <span>{property.rating.toFixed(1)}</span>
            <span className="text-[#78716C]">({property.reviewCount})</span>
          </div>
        </div>

        <button
          id="btn-reserve-mobile"
          onClick={handleBookNow}
          className="px-6 py-2.5 bg-[#B85014] hover:bg-[#963E0B] text-white rounded-xl text-xs font-bold shadow-xs transition-transform active:scale-95"
        >
          {property.isInstantBook ? 'Instant Reserve' : 'Reserve'}
        </button>
      </div>

      {/* Report Modal */}
      <ReportListingModal
        isOpen={isReportModalOpen}
        propertyId={property.id}
        propertyTitle={property.title}
        onClose={() => setIsReportModalOpen(false)}
      />

    </div>
  );
};
