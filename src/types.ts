export type AccommodationCategory = 
  | 'all'
  | 'homes'
  | 'rooms'
  | 'apartments'
  | 'guest-houses'
  | 'hotels'
  | 'tents-ashrams'
  | 'unique-stays';

export interface KumbhLocation {
  id: string;
  name: string;
  subLocation: string;
  city: 'Prayagraj' | 'Haridwar' | 'Ujjain' | 'Nashik';
  lat: number;
  lng: number;
  highlight: string;
}

export interface Amenity {
  id: string;
  name: string;
  iconName: string;
  category: 'essentials' | 'sanctity' | 'comfort' | 'safety';
  description?: string;
}

export interface HostProfile {
  id: string;
  name: string;
  avatar: string;
  isSuperhost: boolean;
  isVerified: boolean;
  phoneVerified: boolean;
  emailVerified: boolean;
  joinedYear: number;
  responseRate: string;
  responseTime: string;
  languages: string[];
  bio: string;
}

export interface Review {
  id: string;
  propertyId: string;
  guestId: string;
  guestName: string;
  guestAvatar: string;
  guestLocation?: string;
  createdAt: string;
  rating: number;
  categories: {
    cleanliness: number;
    location: number;
    communication: number;
    value: number;
    sanctity?: number;
  };
  comment: string;
}

export type UserRole = 'guest' | 'host' | 'admin';
export type VerificationStatus = 'pending' | 'verified' | 'rejected' | 'changes_requested' | 'draft';
export type ListingStatus = 'active' | 'inactive' | 'draft';

export interface AppNotification {
  id: string;
  userId: string;
  type: 'listing_approved' | 'listing_rejected' | 'changes_requested' | 'host_application_approved' | 'host_application_rejected' | 'general';
  title: string;
  message: string;
  propertyId?: string;
  propertyTitle?: string;
  rejectionReason?: string;
  isRead: boolean;
  createdAt: string;
}

export interface PropertyImageMeta {
  id: string;
  url: string;
  storageKey?: string;
  caption?: string;
  isPrimary?: boolean;
  sortOrder?: number;
  fileName?: string;
  fileSize?: number;
}

export interface VerificationInfo {
  status: VerificationStatus;
  hostIdVerified: boolean;
  phoneVerified: boolean;
  emailVerified: boolean;
  propertyOwnershipVerified?: boolean;
  physicalInspectionVerified?: boolean;
  submittedAt?: string;
  reviewedAt?: string;
  reviewedBy?: string;
  rejectionReason?: string;
  notes?: string;
}

export interface Property {
  id: string;
  ownerId?: string;
  title: string;
  tagline: string;
  description: string;
  createdBy?: string;
  contactNumber?: string;
  mapUrl?: string;
  googleMapsUrl?: string;
  checkInTime?: string;
  checkOutTime?: string;
  category: AccommodationCategory;
  propertyType: string; // e.g. "Entire Traditional Villa", "Private Vedic Room", "Deluxe Swiss Cottage"
  city: 'Prayagraj' | 'Haridwar' | 'Ujjain' | 'Nashik';
  area: string; // e.g. "Arail Ghat Sector 4", "Sangam Marg", "Civil Lines"
  address: string;
  isApproximateLocation: boolean;
  lat: number;
  lng: number;
  distanceToGhats: string; // e.g. "450m from Sangam Snan Ghat"
  pricePerNight: number;
  cleaningFee: number;
  serviceFeeRate: number; // e.g. 0.05
  guestCapacity: number;
  bedrooms: number;
  beds: number;
  bathrooms: number;
  images: string[];
  imageMeta?: PropertyImageMeta[];
  verificationStatus?: VerificationStatus;
  verificationInfo?: VerificationInfo;
  listingStatus?: ListingStatus;
  verifiedBy?: string;
  verifiedAt?: string;
  rejectionReason?: string;
  host: HostProfile;
  amenities: string[]; // amenity IDs
  houseRules: string[];
  kumbhGuidelines?: string[];
  rating: number;
  reviewCount: number;
  isInstantBook: boolean;
  isFreeCancellation: boolean;
  isFeatured?: boolean;
  createdAt: string;
}

export interface NashikDestination {
  id: string;
  name: string;
  marathiName?: string;
  tagline: string;
  description: string;
  image: string;
  category: 'spiritual' | 'nature' | 'heritage' | 'vineyard' | 'food' | 'weekend' | 'culture';
  distanceFromCityCenter: string;
  bestTimeToVisit: string;
  highlights: string[];
  lat: number;
  lng: number;
  staysCount: number;
  kumbhSignificance?: string;
}

export type POICategory = 'all' | 'accommodation' | 'temple' | 'ghat' | 'attraction' | 'nature' | 'vineyard' | 'food' | 'transport';

export interface NashikPointOfInterest {
  id: string;
  title: string;
  marathiTitle?: string;
  category: 'temple' | 'ghat' | 'attraction' | 'nature' | 'vineyard' | 'food' | 'transport';
  description: string;
  image: string;
  lat: number;
  lng: number;
  area: string;
  timings?: string;
  entryFee?: string;
  kumbhSignificance?: string;
  tags: string[];
}

export interface Booking {
  id: string;
  bookingReference: string; // e.g. KN-2026-9812
  propertyId: string;
  propertyTitle: string;
  propertyImage: string;
  propertyType: string;
  propertyLocation: string;
  city: string;
  lat: number;
  lng: number;
  hostName: string;
  hostPhone: string;
  userId: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  checkInDate: string;
  checkOutDate: string;
  totalNights: number;
  guestsCount: {
    adults: number;
    children: number;
  };
  pricing: {
    nightlyPrice: number;
    baseTotal: number;
    cleaningFee: number;
    serviceFee: number;
    taxes: number;
    totalAmount: number;
  };
  status: 'confirmed' | 'active' | 'completed' | 'cancelled';
  paymentMethod: 'upi' | 'card' | 'netbanking' | 'pay_at_property';
  paymentStatus: 'paid' | 'partial' | 'pending';
  specialRequests?: string;
  createdAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  receiverId?: string;
  propertyId?: string;
  senderRole: 'guest' | 'host' | 'admin';
  text: string;
  createdAt: string;
  isRead: boolean;
}

export interface Conversation {
  id: string;
  propertyId: string;
  propertyTitle: string;
  propertyImage: string;
  propertyLocation?: string;
  propertyPrice?: number;
  hostId: string;
  hostName: string;
  hostAvatar: string;
  hostPhone?: string;
  guestId: string;
  guestName: string;
  guestAvatar?: string;
  guestPhone?: string;
  bookingId?: string;
  lastMessage: string;
  lastMessageAt: string;
  unreadCount: number;
  unreadCountGuest?: number;
  unreadCountHost?: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  role?: UserRole;
  isHost: boolean;
  phoneVerified: boolean;
  emailVerified: boolean;
  governmentIdVerified: boolean;
  memberSince: string;
  emergencyContact?: string;
}

export interface FilterOptions {
  city?: string;
  searchQuery?: string;
  category?: AccommodationCategory;
  minPrice?: number;
  maxPrice?: number;
  guests?: number;
  bedrooms?: number;
  bathrooms?: number;
  amenities?: string[];
  minRating?: number;
  instantBookOnly?: boolean;
  freeCancellationOnly?: boolean;
  nearGhatsOnly?: boolean;
}

export interface ReportListingRequest {
  propertyId: string;
  reason: string;
  details: string;
  reportedByEmail?: string;
}

export type HostApplicationStatus = 'pending' | 'approved' | 'rejected';

export interface HostApplication {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  governmentId?: string; // Optional Govt ID / Aadhaar / PAN / Passport info or document reference
  status: HostApplicationStatus;
  rejectionReason?: string;
  createdAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
}
