import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Building2, 
  MapPin, 
  IndianRupee, 
  Sparkles, 
  Check, 
  ArrowLeft, 
  ShieldCheck, 
  EyeOff, 
  Clock, 
  AlertCircle,
  ShieldAlert,
  Phone,
  Compass,
  FileText,
  Plus,
  Trash2,
  CheckCircle2,
  Info
} from 'lucide-react';
import { api } from '../services/api';
import { AMENITIES_LIST, NASHIK_DESTINATIONS } from '../data/seedData';
import { AccommodationCategory, HostApplication } from '../types';
import { useAuth } from '../context/AuthContext';
import { PropertyImageUploader, ImageItem } from '../components/PropertyImageUploader';
import { BecomeHostModal } from '../components/BecomeHostModal';
import { useStays } from '../context/StayContext';

const INITIAL_DEFAULT_IMAGES: ImageItem[] = [
  {
    id: 'img_init_1',
    url: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80',
    caption: 'Courtyard & traditional architecture',
    isPrimary: true,
    sortOrder: 0,
    fileName: 'courtyard.jpg',
    fileSize: 340000
  },
  {
    id: 'img_init_2',
    url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80',
    caption: 'Guest bedroom with wooden cot & fresh linens',
    isPrimary: false,
    sortOrder: 1,
    fileName: 'bedroom.jpg',
    fileSize: 280000
  },
  {
    id: 'img_init_3',
    url: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1200&q=80',
    caption: 'Hygienic bathroom with 24/7 hot water geyser',
    isPrimary: false,
    sortOrder: 2,
    fileName: 'bathroom.jpg',
    fileSize: 210000
  }
];

const PROPERTY_TYPES = [
  'Heritage Wada Home',
  'Dharamshala / Pilgrim Lodge',
  'Ashram / Kuti',
  'Eco Stone Cottage',
  'Family Homestay',
  'Boutique Hotel',
  'Deluxe Apartment',
  'Luxury Swiss Tent'
];

const DEFAULT_HOUSE_RULES = [
  'Strictly pure vegetarian (No onion/garlic options available)',
  'No alcohol, smoking, or tobacco allowed on premises',
  'Quiet hours between 10:00 PM and 5:00 AM',
  'Valid government photo ID required for all guests at check-in',
  'Footwear must be removed at main entrance / pooja areas'
];

export const CreateListingPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, requireAuth } = useAuth();
  const { refreshProperties } = useStays();

  // 1. Core Required Listing Fields
  const [title, setTitle] = useState('');
  const [propertyType, setPropertyType] = useState('Heritage Wada Home');
  const [category, setCategory] = useState<AccommodationCategory>('homes');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [area, setArea] = useState('Panchavati');
  const [googleMapsUrl, setGoogleMapsUrl] = useState('');
  const [contactNumber, setContactNumber] = useState(user?.phone || '');
  const [pricePerNight, setPricePerNight] = useState<number>(3200);
  const [guestCapacity, setGuestCapacity] = useState<number>(4);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([
    'sattvic-food', 'hot-water', 'wifi', 'parking', 'pooja-space'
  ]);
  const [checkInTime, setCheckInTime] = useState('12:00 PM');
  const [checkOutTime, setCheckOutTime] = useState('10:00 AM');
  const [houseRules, setHouseRules] = useState<string[]>(DEFAULT_HOUSE_RULES);
  const [customRule, setCustomRule] = useState('');

  // Additional detail fields
  const [tagline, setTagline] = useState('');
  const [city] = useState('Nashik');
  const [distanceToGhats, setDistanceToGhats] = useState('350m to Ramkund & Godavari Ghat');
  const [bedrooms, setBedrooms] = useState(2);
  const [beds, setBeds] = useState(2);
  const [bathrooms, setBathrooms] = useState(2);
  const [images, setImages] = useState<ImageItem[]>(INITIAL_DEFAULT_IMAGES);
  const [isApproximateLocation, setIsApproximateLocation] = useState(true);
  const [isInstantBook, setIsInstantBook] = useState(true);

  // States
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submittedPropertyId, setSubmittedPropertyId] = useState<string | null>(null);

  // Host access check
  const [hostApp, setHostApp] = useState<HostApplication | null>(null);
  const [isBecomeHostModalOpen, setIsBecomeHostModalOpen] = useState(false);

  const isApprovedHost = Boolean(user && (user.role === 'host' || user.role === 'admin' || user.isHost));

  useEffect(() => {
    if (user?.phone && !contactNumber) {
      setContactNumber(user.phone);
    }
  }, [user]);

  useEffect(() => {
    if (isAuthenticated && !isApprovedHost) {
      api.getHostApplicationStatus()
        .then(res => {
          if (res.success && res.application) {
            setHostApp(res.application);
          }
        });
    }
  }, [isAuthenticated, isApprovedHost]);

  // Access Control Guard: Non-hosts redirected to host application state
  if (isAuthenticated && !isApprovedHost) {
    const isPending = hostApp?.status === 'pending';

    return (
      <div id="create-listing-host-guard" className="min-h-screen py-16 px-4 bg-[#FCFAF7] flex items-center justify-center">
        <div className="max-w-md w-full bg-white border border-[#EFE8DE] rounded-3xl p-8 text-center shadow-xs space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-[#FAF3EA] text-[#C85A17] flex items-center justify-center mx-auto border border-[#F6D8A8]">
            {isPending ? <Clock className="w-7 h-7" /> : <Building2 className="w-7 h-7" />}
          </div>
          <div>
            <h2 className="font-heading font-bold text-xl text-[#1F2937]">
              {isPending ? 'Host Application Pending Approval' : 'Host Account Required'}
            </h2>
            <p className="text-xs text-[#78716C] mt-2 leading-relaxed">
              {isPending
                ? 'Your host application has been submitted and is currently being audited by the KumbhNivas trust committee. Once approved, you can immediately create and publish listings.'
                : 'To maintain the highest standards of safety, authenticity, and sanctity for pilgrims, only approved hosts can create accommodation listings.'}
            </p>
          </div>

          <div className="pt-2 flex flex-col gap-2.5">
            {!isPending ? (
              <button
                id="btn-apply-host-guard"
                onClick={() => setIsBecomeHostModalOpen(true)}
                className="w-full py-3 bg-[#C85A17] hover:bg-[#B34D10] text-white rounded-full text-xs font-bold shadow-xs cursor-pointer"
              >
                Apply to Become a Host
              </button>
            ) : (
              <button
                onClick={() => navigate('/profile')}
                className="w-full py-3 bg-[#1F2937] hover:bg-black text-white rounded-full text-xs font-bold shadow-xs cursor-pointer"
              >
                View Application in Profile
              </button>
            )}
            <button
              onClick={() => navigate(-1)}
              className="w-full py-2.5 text-xs text-[#78716C] hover:text-[#1F2937] font-semibold cursor-pointer"
            >
              Go Back
            </button>
          </div>
        </div>

        <BecomeHostModal
          isOpen={isBecomeHostModalOpen}
          onClose={() => setIsBecomeHostModalOpen(false)}
          initialName={user?.name}
          initialEmail={user?.email}
          initialPhone={user?.phone}
          onApplicationSubmitted={(app) => setHostApp(app)}
        />
      </div>
    );
  }

  const toggleAmenity = (id: string) => {
    setSelectedAmenities(prev =>
      prev.includes(id) ? prev.filter(a => a !== id) : [...prev, id]
    );
  };

  const handleAddCustomRule = () => {
    if (!customRule.trim()) return;
    if (!houseRules.includes(customRule.trim())) {
      setHouseRules(prev => [...prev, customRule.trim()]);
    }
    setCustomRule('');
  };

  const handleRemoveRule = (ruleToRemove: string) => {
    setHouseRules(prev => prev.filter(r => r !== ruleToRemove));
  };

  const executeSubmit = async () => {
    if (!title.trim()) {
      setValidationError('Please provide a Property Name.');
      return;
    }
    if (!description.trim()) {
      setValidationError('Please provide a Description for your property.');
      return;
    }
    if (!address.trim()) {
      setValidationError('Please enter the Full Address.');
      return;
    }
    if (!contactNumber.trim()) {
      setValidationError('Please provide a Contact Number for guest inquiries.');
      return;
    }
    if (images.length === 0) {
      setValidationError('Please upload at least 1 photograph for your property.');
      return;
    }

    setValidationError(null);
    setIsSubmitting(true);
    try {
      const payload = {
        title: title.trim(),
        propertyType,
        category,
        description: description.trim(),
        address: address.trim(),
        area,
        city,
        googleMapsUrl: googleMapsUrl.trim() || undefined,
        mapUrl: googleMapsUrl.trim() || undefined,
        contactNumber: contactNumber.trim(),
        pricePerNight: Number(pricePerNight) || 2500,
        guestCapacity: Number(guestCapacity) || 4,
        amenities: selectedAmenities,
        checkInTime: checkInTime || '12:00 PM',
        checkOutTime: checkOutTime || '10:00 AM',
        houseRules: houseRules.length > 0 ? houseRules : DEFAULT_HOUSE_RULES,
        tagline: tagline.trim() || `Authentic accommodation in ${area}, Nashik`,
        distanceToGhats: distanceToGhats.trim() || 'Walking distance to Godavari Ghat',
        bedrooms: Number(bedrooms) || 2,
        beds: Number(beds) || 2,
        bathrooms: Number(bathrooms) || 1,
        cleaningFee: 350,
        images: images.map(img => img.url),
        imageMeta: images.map((img, idx) => ({
          id: img.id,
          url: img.url,
          caption: img.caption || '',
          isPrimary: img.isPrimary || idx === 0,
          sortOrder: idx,
          fileName: img.fileName,
          fileSize: img.fileSize
        })),
        isInstantBook,
        isApproximateLocation
      };

      const res = await api.createProperty(payload);
      if (res.success && res.property) {
        await refreshProperties();
        setSubmittedPropertyId(res.property.id);
      } else {
        setValidationError(res.message || 'Failed to submit property. Please check your connection.');
      }
    } catch (err: any) {
      console.error(err);
      setValidationError(err.message || 'Failed to publish listing. Please verify all details.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const isAuthed = requireAuth({
      type: 'HOST',
      onResume: () => executeSubmit(),
      message: 'Sign in with your verified host account to submit a property listing.'
    });

    if (isAuthed) {
      await executeSubmit();
    }
  };

  return (
    <div id="create-listing-page" className="min-h-screen pb-24 lg:pb-16 bg-[#FCFAF7]">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        
        {/* Back navigation */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 text-xs font-bold text-[#78716C] hover:text-[#1F2937] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Host Dashboard</span>
        </button>

        {/* Page Title */}
        <div>
          <span className="text-[11px] font-bold text-[#C85A17] uppercase tracking-wider">
            Host Listing Submission
          </span>
          <h1 className="font-heading font-bold text-2xl sm:text-3xl text-[#1F2937] mt-0.5">
            Submit New Property Listing
          </h1>
          <p className="text-xs text-[#78716C] mt-1">
            Fill in the authentic accommodation details and photos below. Your listing will be audited by our trust administrators before publishing to public yatris.
          </p>
        </div>

        {/* Verification Status Notice */}
        <div className="p-4 bg-[#FDF8F3] border border-[#F0D5C2] rounded-2xl flex items-start gap-3">
          <Clock className="w-5 h-5 text-[#C85A17] shrink-0 mt-0.5" />
          <div className="text-xs space-y-1">
            <p className="font-bold text-[#9A3B05]">
              Listing Verification Guarantee
            </p>
            <p className="text-[#78716C] leading-relaxed">
              Every newly submitted listing is saved with <strong>verificationStatus: "pending"</strong> and linked to your host profile. The listing will remain unlisted from public search until verified by our Nashik trust moderator.
            </p>
          </div>
        </div>

        {validationError && (
          <div className="flex items-center gap-2 p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-2xl">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span className="font-medium">{validationError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Section 1: Property Identity & Type */}
          <div className="bg-white border border-[#EFE8DE] rounded-3xl p-6 space-y-4 shadow-xs">
            <h2 className="font-heading font-bold text-base text-[#1F2937] flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#C85A17]" />
              <span>1. Property Information & Type</span>
            </h2>
            
            <div>
              <label className="block text-xs font-bold text-[#57534E] mb-1">
                Property Name <span className="text-red-500">*</span>
              </label>
              <input
                id="input-property-name"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Godavari Heritage Wada & Kuti"
                className="w-full p-2.5 bg-[#FAF6F0] border border-[#EFE8DE] rounded-xl text-xs text-[#1F2937] outline-none font-medium focus:border-[#C85A17]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#57534E] mb-1">
                  Property Type <span className="text-red-500">*</span>
                </label>
                <select
                  id="select-property-type"
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="w-full p-2.5 bg-[#FAF6F0] border border-[#EFE8DE] rounded-xl text-xs text-[#1F2937] outline-none font-semibold focus:border-[#C85A17]"
                >
                  {PROPERTY_TYPES.map((pt) => (
                    <option key={pt} value={pt}>{pt}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#57534E] mb-1">
                  Category Tag
                </label>
                <select
                  id="select-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as AccommodationCategory)}
                  className="w-full p-2.5 bg-[#FAF6F0] border border-[#EFE8DE] rounded-xl text-xs text-[#1F2937] outline-none font-semibold focus:border-[#C85A17]"
                >
                  <option value="homes">Entire Heritage Home</option>
                  <option value="guest-houses">Pilgrim Guest House</option>
                  <option value="rooms">Private Room</option>
                  <option value="tents-ashrams">Ashram & Swiss Tent</option>
                  <option value="apartments">Serviced Apartment</option>
                  <option value="hotels">Boutique Hotel</option>
                  <option value="unique-stays">Unique Spiritual Stay</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#57534E] mb-1">
                Description <span className="text-red-500">*</span>
              </label>
              <textarea
                id="input-description"
                rows={4}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Detail your accommodation, quiet surroundings, proximity to the Mela ghats, sattvic dining arrangements, and what yatris can expect..."
                className="w-full p-3 bg-[#FAF6F0] border border-[#EFE8DE] rounded-xl text-xs text-[#1F2937] outline-none focus:border-[#C85A17]"
              />
            </div>
          </div>

          {/* Section 2: Location & Contact */}
          <div className="bg-white border border-[#EFE8DE] rounded-3xl p-6 space-y-4 shadow-xs">
            <h2 className="font-heading font-bold text-base text-[#1F2937] flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#C85A17]" />
              <span>2. Location & Contact Details</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#57534E] mb-1">
                  Area / Zone in Nashik <span className="text-red-500">*</span>
                </label>
                <select
                  id="select-area"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="w-full p-2.5 bg-[#FAF6F0] border border-[#EFE8DE] rounded-xl text-xs text-[#1F2937] outline-none font-semibold focus:border-[#C85A17]"
                >
                  {NASHIK_DESTINATIONS.map((dest) => (
                    <option key={dest.id} value={dest.name}>
                      {dest.name} ({dest.category})
                    </option>
                  ))}
                  <option value="Panchavati">Panchavati</option>
                  <option value="Ramkund">Ramkund</option>
                  <option value="Trimbakeshwar">Trimbakeshwar</option>
                  <option value="Tapovan">Tapovan</option>
                  <option value="Gangapur Road">Gangapur Road</option>
                  <option value="Nashik Road">Nashik Road</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#57534E] mb-1">
                  Contact Number <span className="text-red-500">*</span>
                </label>
                <div className="relative flex items-center">
                  <Phone className="w-3.5 h-3.5 text-[#78716C] absolute left-3" />
                  <input
                    id="input-contact-number"
                    type="tel"
                    required
                    value={contactNumber}
                    onChange={(e) => setContactNumber(e.target.value)}
                    placeholder="+91 98234 56789"
                    className="w-full pl-9 pr-3 py-2.5 bg-[#FAF6F0] border border-[#EFE8DE] rounded-xl text-xs text-[#1F2937] outline-none font-medium focus:border-[#C85A17]"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#57534E] mb-1">
                Full Address <span className="text-red-500">*</span>
              </label>
              <input
                id="input-full-address"
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. Plot 18, Near Sita Gumpha & Kalaram Mandir, Panchavati, Nashik 422003"
                className="w-full p-2.5 bg-[#FAF6F0] border border-[#EFE8DE] rounded-xl text-xs text-[#1F2937] outline-none font-medium focus:border-[#C85A17]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#57534E] mb-1">
                Google Maps Location URL / Pin
              </label>
              <div className="relative flex items-center">
                <Compass className="w-3.5 h-3.5 text-[#78716C] absolute left-3" />
                <input
                  id="input-google-maps-url"
                  type="text"
                  value={googleMapsUrl}
                  onChange={(e) => setGoogleMapsUrl(e.target.value)}
                  placeholder="e.g. https://maps.google.com/?q=20.0062,73.7938 or Google Plus Code"
                  className="w-full pl-9 pr-3 py-2.5 bg-[#FAF6F0] border border-[#EFE8DE] rounded-xl text-xs text-[#1F2937] outline-none font-medium focus:border-[#C85A17]"
                />
              </div>
              <p className="text-[11px] text-[#78716C] mt-1">
                Paste Google Maps share link, embed link, or coordinates so pilgrims can navigate directly.
              </p>
            </div>
          </div>

          {/* Section 3: Pricing, Capacity & Timings */}
          <div className="bg-white border border-[#EFE8DE] rounded-3xl p-6 space-y-4 shadow-xs">
            <h2 className="font-heading font-bold text-base text-[#1F2937] flex items-center gap-2">
              <IndianRupee className="w-4 h-4 text-[#C85A17]" />
              <span>3. Pricing, Capacity & Timings</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#57534E] mb-1">
                  Price Per Night (₹ INR) <span className="text-red-500">*</span>
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3 text-sm font-bold text-[#78716C]">₹</span>
                  <input
                    id="input-price-per-night"
                    type="number"
                    required
                    min="300"
                    max="100000"
                    step="50"
                    value={pricePerNight}
                    onChange={(e) => setPricePerNight(Number(e.target.value))}
                    className="w-full pl-8 pr-3 py-2.5 bg-[#FAF6F0] border border-[#EFE8DE] rounded-xl text-sm font-bold text-[#1F2937] outline-none focus:border-[#C85A17]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#57534E] mb-1">
                  Guest Capacity <span className="text-red-500">*</span>
                </label>
                <input
                  id="input-guest-capacity"
                  type="number"
                  required
                  min="1"
                  max="50"
                  value={guestCapacity}
                  onChange={(e) => setGuestCapacity(Number(e.target.value))}
                  className="w-full p-2.5 bg-[#FAF6F0] border border-[#EFE8DE] rounded-xl text-xs font-bold text-[#1F2937] outline-none focus:border-[#C85A17]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div>
                <label className="block text-xs font-bold text-[#57534E] mb-1">
                  Check-in Time <span className="text-red-500">*</span>
                </label>
                <select
                  id="select-checkin-time"
                  value={checkInTime}
                  onChange={(e) => setCheckInTime(e.target.value)}
                  className="w-full p-2.5 bg-[#FAF6F0] border border-[#EFE8DE] rounded-xl text-xs text-[#1F2937] outline-none font-semibold focus:border-[#C85A17]"
                >
                  <option value="10:00 AM">10:00 AM</option>
                  <option value="11:00 AM">11:00 AM</option>
                  <option value="12:00 PM">12:00 PM (Standard)</option>
                  <option value="01:00 PM">01:00 PM</option>
                  <option value="02:00 PM">02:00 PM</option>
                  <option value="Flexible / 24 Hours">Flexible / 24 Hours</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#57534E] mb-1">
                  Check-out Time <span className="text-red-500">*</span>
                </label>
                <select
                  id="select-checkout-time"
                  value={checkOutTime}
                  onChange={(e) => setCheckOutTime(e.target.value)}
                  className="w-full p-2.5 bg-[#FAF6F0] border border-[#EFE8DE] rounded-xl text-xs text-[#1F2937] outline-none font-semibold focus:border-[#C85A17]"
                >
                  <option value="09:00 AM">09:00 AM</option>
                  <option value="10:00 AM">10:00 AM (Standard)</option>
                  <option value="11:00 AM">11:00 AM</option>
                  <option value="12:00 PM">12:00 PM</option>
                  <option value="01:00 PM">01:00 PM</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 4: Multiple Photo Upload (Up to 10 photos) */}
          <div className="bg-white border border-[#EFE8DE] rounded-3xl p-6 space-y-4 shadow-xs">
            <h2 className="font-heading font-bold text-base text-[#1F2937] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#C85A17]" />
              <span>4. Multiple Photo Upload (Up to 10 photos)</span>
            </h2>
            <PropertyImageUploader
              images={images}
              onChange={setImages}
              maxFiles={10}
            />
          </div>

          {/* Section 5: Amenities */}
          <div className="bg-white border border-[#EFE8DE] rounded-3xl p-6 space-y-4 shadow-xs">
            <h2 className="font-heading font-bold text-base text-[#1F2937] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#C85A17]" />
              <span>5. Amenities & Pilgrim Comforts</span>
            </h2>
            <p className="text-xs text-[#78716C]">
              Select all conveniences available for pilgrims and visitors:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {AMENITIES_LIST.map((am) => {
                const isSelected = selectedAmenities.includes(am.id);
                return (
                  <button
                    key={am.id}
                    type="button"
                    onClick={() => toggleAmenity(am.id)}
                    className={`flex items-start gap-2.5 p-3 rounded-2xl text-left border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#FAF3EA] border-[#C85A17] text-[#1F2937]'
                        : 'bg-white border-[#E7DFC6] text-[#57534E] hover:border-[#C85A17]'
                    }`}
                  >
                    <div className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 ${
                      isSelected ? 'bg-[#C85A17] text-white' : 'border border-[#D6D3D1]'
                    }`}>
                      {isSelected && <Check className="w-3.5 h-3.5" />}
                    </div>
                    <div>
                      <p className="text-xs font-bold">{am.name}</p>
                      <p className="text-[10px] text-[#78716C]">{am.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 6: House Rules */}
          <div className="bg-white border border-[#EFE8DE] rounded-3xl p-6 space-y-4 shadow-xs">
            <h2 className="font-heading font-bold text-base text-[#1F2937] flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#C85A17]" />
              <span>6. House Rules & Guidelines</span>
            </h2>
            
            <div className="space-y-2">
              {houseRules.map((rule, idx) => (
                <div 
                  key={idx} 
                  className="flex items-center justify-between p-2.5 bg-[#FAF6F0] rounded-xl border border-[#EFE8DE] text-xs text-[#1F2937]"
                >
                  <span className="flex-1 font-medium">{rule}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveRule(rule)}
                    className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg cursor-pointer"
                    title="Remove rule"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex gap-2 pt-1">
              <input
                type="text"
                value={customRule}
                onChange={(e) => setCustomRule(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCustomRule();
                  }
                }}
                placeholder="Add another house rule (e.g. No loud music after 9 PM)"
                className="flex-1 p-2.5 bg-[#FAF6F0] border border-[#EFE8DE] rounded-xl text-xs text-[#1F2937] outline-none"
              />
              <button
                type="button"
                onClick={handleAddCustomRule}
                className="px-4 py-2.5 bg-[#1F2937] hover:bg-black text-white text-xs font-bold rounded-xl flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Rule</span>
              </button>
            </div>
          </div>

          {/* Section 7: Booking & Privacy Settings */}
          <div className="bg-white border border-[#EFE8DE] rounded-3xl p-6 space-y-3 shadow-xs">
            <label className="flex items-center justify-between p-3.5 bg-[#FAF6F0] rounded-2xl border border-[#EFE8DE] cursor-pointer">
              <div className="flex items-center gap-2">
                <EyeOff className="w-4 h-4 text-[#C85A17]" />
                <div>
                  <p className="text-xs font-bold text-[#1F2937]">Show Approximate Location on Map</p>
                  <p className="text-[11px] text-[#78716C]">Shows general radius to public until reservation is confirmed</p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={isApproximateLocation}
                onChange={(e) => setIsApproximateLocation(e.target.checked)}
                className="w-4 h-4 accent-[#C85A17] rounded cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between p-3.5 bg-[#FAF6F0] rounded-2xl border border-[#EFE8DE] cursor-pointer">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#C85A17]" />
                <div>
                  <p className="text-xs font-bold text-[#1F2937]">Enable Instant Booking</p>
                  <p className="text-[11px] text-[#78716C]">Pilgrims can reserve instantly without waiting for manual confirmation</p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={isInstantBook}
                onChange={(e) => setIsInstantBook(e.target.checked)}
                className="w-4 h-4 accent-[#C85A17] rounded cursor-pointer"
              />
            </label>
          </div>

          {/* Submit Button */}
          <button
            id="btn-publish-listing"
            type="submit"
            disabled={isSubmitting}
            className="w-full py-4 bg-[#C85A17] hover:bg-[#B34D10] text-white rounded-2xl text-sm font-bold shadow-md transition-transform active:scale-98 disabled:opacity-50 cursor-pointer"
          >
            {isSubmitting ? 'Submitting Listing to Database...' : 'Submit Listing for Verification (Pending Review)'}
          </button>

        </form>

      </div>

      {/* Submission Success Modal */}
      {submittedPropertyId && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl border border-[#EFE8DE] text-center space-y-5 animate-in zoom-in-95">
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <div>
              <span className="text-[10px] font-bold px-3 py-1 bg-amber-50 text-amber-800 border border-amber-200 rounded-full">
                verificationStatus: pending
              </span>
              <h3 className="font-heading font-bold text-xl text-[#1F2937] mt-3">
                Listing Submitted Successfully!
              </h3>
              <p className="text-xs text-[#78716C] mt-2 leading-relaxed">
                Your accommodation <strong>"{title}"</strong> has been saved with pending status. Our Nashik trust team will review the photos and details. You can view, manage, and edit your listing from the Host Dashboard.
              </p>
            </div>

            <div className="pt-2 flex flex-col gap-2.5">
              <button
                id="btn-go-to-my-listings"
                onClick={() => navigate('/host/listings')}
                className="w-full py-3 bg-[#C85A17] hover:bg-[#B34D10] text-white rounded-full text-xs font-bold shadow-xs cursor-pointer"
              >
                Go to My Listings
              </button>
              <button
                onClick={() => navigate(`/stay/${submittedPropertyId}`)}
                className="w-full py-2.5 bg-[#FAF6F0] hover:bg-[#EFE8DE] text-[#1F2937] rounded-full text-xs font-bold cursor-pointer"
              >
                Preview Listing
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
