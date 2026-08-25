import { 
  Property, 
  Booking, 
  Review, 
  Conversation, 
  Message, 
  User, 
  Amenity, 
  NashikDestination, 
  NashikPointOfInterest, 
  FilterOptions,
  HostApplication,
  AppNotification
} from '../types';
import { 
  NASHIK_DESTINATIONS, 
  NASHIK_POINTS_OF_INTEREST, 
  NASHIK_PROPERTIES, 
  AMENITIES_LIST,
  INITIAL_CONVERSATIONS
} from '../data/seedData';

const TOKEN_KEY = 'kumbhnivas_session_token';

function getAuthHeaders(extraHeaders: Record<string, string> = {}): Record<string, string> {
  const headers: Record<string, string> = { ...extraHeaders };
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }
  return headers;
}

async function safeFetch<T>(url: string, options: RequestInit = {}, fallback: T): Promise<T> {
  try {
    const res = await fetch(url, options);
    if (!res.ok) {
      const errorData = await res.json().catch(() => null);
      return errorData || fallback;
    }
    return await res.json();
  } catch (err) {
    console.warn(`[KumbhNivas API] Network request to ${url} failed, using fallback:`, err);
    return fallback;
  }
}

export const api = {
  // Token helper
  getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(TOKEN_KEY);
  },

  setToken(token: string) {
    if (typeof window !== 'undefined') {
      localStorage.setItem(TOKEN_KEY, token);
    }
  },

  clearToken() {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(TOKEN_KEY);
    }
  },

  // App & Google Maps Configuration
  async getConfig(): Promise<{ success: boolean; googleMapsApiKey?: string }> {
    return safeFetch('/api/config', {}, {
      success: true,
      googleMapsApiKey: (import.meta as any).env?.VITE_GOOGLE_MAPS_API_KEY || ''
    });
  },

  // Destinations & Attractions (Nashik)
  async getDestinations(): Promise<{ success: boolean; destinations: NashikDestination[] }> {
    return safeFetch('/api/destinations', { headers: getAuthHeaders() }, {
      success: true,
      destinations: NASHIK_DESTINATIONS
    });
  },

  async getDestination(id: string): Promise<{ success: boolean; destination: NashikDestination; nearbyProperties: Property[] }> {
    const defaultDest = NASHIK_DESTINATIONS.find(d => d.id === id) || NASHIK_DESTINATIONS[0];
    const defaultNearby = NASHIK_PROPERTIES.filter(p => 
      p.area.toLowerCase().includes(defaultDest.name.toLowerCase()) ||
      p.title.toLowerCase().includes(defaultDest.name.toLowerCase())
    );

    return safeFetch(`/api/destinations/${id}`, { headers: getAuthHeaders() }, {
      success: true,
      destination: defaultDest,
      nearbyProperties: defaultNearby.length > 0 ? defaultNearby : NASHIK_PROPERTIES.slice(0, 3)
    });
  },

  async getPois(category?: string): Promise<{ success: boolean; pois: NashikPointOfInterest[]; count: number }> {
    const url = category && category !== 'all' ? `/api/pois?category=${encodeURIComponent(category)}` : '/api/pois';
    const filtered = category && category !== 'all' 
      ? NASHIK_POINTS_OF_INTEREST.filter(p => p.category === category)
      : NASHIK_POINTS_OF_INTEREST;

    return safeFetch(url, { headers: getAuthHeaders() }, {
      success: true,
      pois: filtered,
      count: filtered.length
    });
  },

  // Properties
  async getProperties(filters?: FilterOptions & { destination?: string }): Promise<{ success: boolean; properties: Property[]; count: number }> {
    const params = new URLSearchParams();
    if (filters?.destination && filters.destination !== 'all') params.append('destination', filters.destination);
    if (filters?.category && filters.category !== 'all') params.append('category', filters.category);
    if (filters?.searchQuery) params.append('search', filters.searchQuery);
    if (filters?.minPrice) params.append('minPrice', filters.minPrice.toString());
    if (filters?.maxPrice) params.append('maxPrice', filters.maxPrice.toString());
    if (filters?.guests) params.append('guests', filters.guests.toString());
    if (filters?.bedrooms) params.append('bedrooms', filters.bedrooms.toString());
    if (filters?.minRating) params.append('minRating', filters.minRating.toString());
    if (filters?.instantBookOnly) params.append('instantBook', 'true');
    if (filters?.freeCancellationOnly) params.append('freeCancellation', 'true');
    if (filters?.amenities && filters.amenities.length > 0) {
      params.append('amenities', filters.amenities.join(','));
    }

    return safeFetch(`/api/properties?${params.toString()}`, { headers: getAuthHeaders() }, {
      success: true,
      properties: NASHIK_PROPERTIES,
      count: NASHIK_PROPERTIES.length
    });
  },

  async getProperty(id: string): Promise<{ success: boolean; property: Property; reviews: Review[] }> {
    const defaultProp = NASHIK_PROPERTIES.find(p => p.id === id) || NASHIK_PROPERTIES[0];
    return safeFetch(`/api/properties/${id}`, { headers: getAuthHeaders() }, {
      success: true,
      property: defaultProp,
      reviews: []
    });
  },

  async checkAvailability(propertyId: string, checkIn: string, checkOut: string): Promise<{ 
    success: boolean; 
    available: boolean; 
    bookedRanges: Array<{ checkIn: string; checkOut: string }> 
  }> {
    return safeFetch(`/api/properties/${propertyId}/availability?checkIn=${encodeURIComponent(checkIn)}&checkOut=${encodeURIComponent(checkOut)}`, {
      headers: getAuthHeaders()
    }, {
      success: true,
      available: true,
      bookedRanges: []
    });
  },

  async createProperty(data: Partial<Property>): Promise<{ success: boolean; property: Property; message: string }> {
    return safeFetch('/api/properties', {
      method: 'POST',
      headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(data)
    }, {
      success: false,
      property: data as Property,
      message: 'Failed to communicate with server.'
    });
  },

  async updateProperty(id: string, data: Partial<Property>): Promise<{ success: boolean; property: Property; message: string }> {
    return safeFetch(`/api/properties/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(data)
    }, {
      success: false,
      property: data as Property,
      message: 'Failed to communicate with server.'
    });
  },

  async deleteProperty(id: string): Promise<{ success: boolean; message: string }> {
    return safeFetch(`/api/properties/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders()
    }, {
      success: false,
      message: 'Failed to delete property.'
    });
  },

  // Upload Property Images
  async uploadImages(items: Array<{ image: string; caption?: string; fileName?: string; fileSize?: number }>): Promise<{
    success: boolean;
    message: string;
    images: Array<{
      id: string;
      url: string;
      storageKey?: string;
      caption?: string;
      isPrimary?: boolean;
      sortOrder?: number;
      fileName?: string;
      fileSize?: number;
    }>;
  }> {
    return safeFetch('/api/upload', {
      method: 'POST',
      headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ images: items })
    }, {
      success: false,
      message: 'Upload failed.',
      images: []
    });
  },

  // Admin & Moderation
  async getAdminStats(): Promise<{
    success: boolean;
    stats: {
      pendingVerification: number;
      verifiedListings: number;
      rejectedListings: number;
      totalHosts: number;
      totalListings: number;
      totalUsers: number;
      pendingHostApplications?: number;
    };
  }> {
    const defaultStats = {
      pendingVerification: NASHIK_PROPERTIES.filter(p => (p.verificationStatus || 'pending') === 'pending').length,
      verifiedListings: NASHIK_PROPERTIES.filter(p => p.verificationStatus === 'verified').length,
      rejectedListings: NASHIK_PROPERTIES.filter(p => p.verificationStatus === 'rejected').length,
      totalHosts: 2,
      totalListings: NASHIK_PROPERTIES.length,
      totalUsers: 3,
      pendingHostApplications: 1
    };

    return safeFetch('/api/admin/stats', {
      headers: getAuthHeaders()
    }, {
      success: true,
      stats: defaultStats
    });
  },

  async getAdminHostApplications(status?: string): Promise<{ success: boolean; applications: HostApplication[] }> {
    const url = status && status !== 'all' ? `/api/admin/host-applications?status=${encodeURIComponent(status)}` : '/api/admin/host-applications';
    return safeFetch(url, {
      headers: getAuthHeaders()
    }, {
      success: true,
      applications: []
    });
  },

  async approveHostApplication(id: string): Promise<{ success: boolean; message: string; application?: HostApplication }> {
    return safeFetch(`/api/admin/host-applications/${id}/approve`, {
      method: 'POST',
      headers: getAuthHeaders({ 'Content-Type': 'application/json' })
    }, {
      success: false,
      message: 'Failed to approve host application.'
    });
  },

  async rejectHostApplication(id: string, rejectionReason: string): Promise<{ success: boolean; message: string; application?: HostApplication }> {
    return safeFetch(`/api/admin/host-applications/${id}/reject`, {
      method: 'POST',
      headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ rejectionReason })
    }, {
      success: false,
      message: 'Failed to reject host application.'
    });
  },

  async getAdminVerifications(status?: string): Promise<{ success: boolean; properties: Property[] }> {
    const url = status && status !== 'all' ? `/api/admin/verifications?status=${encodeURIComponent(status)}` : '/api/admin/verifications';
    const fallbackList = status && status !== 'all'
      ? NASHIK_PROPERTIES.filter(p => (p.verificationStatus || 'pending') === status)
      : NASHIK_PROPERTIES;

    return safeFetch(url, {
      headers: getAuthHeaders()
    }, {
      success: true,
      properties: fallbackList
    });
  },

  async getAdminUsers(): Promise<{ success: boolean; users: User[] }> {
    return safeFetch('/api/admin/users', {
      headers: getAuthHeaders()
    }, {
      success: true,
      users: []
    });
  },

  async updateVerificationStatus(
    propertyId: string, 
    payload: { 
      status: 'pending' | 'verified' | 'rejected' | 'changes_requested'; 
      rejectionReason?: string; 
      notes?: string;
      propertyOwnershipVerified?: boolean;
      physicalInspectionVerified?: boolean;
    }
  ): Promise<{ success: boolean; property: Property; message: string }> {
    return safeFetch(`/api/admin/properties/${propertyId}/verification`, {
      method: 'PATCH',
      headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload)
    }, {
      success: false,
      property: {} as Property,
      message: 'Failed to update verification status.'
    });
  },

  async getVerificationQueue(): Promise<{ success: boolean; properties: Property[] }> {
    return this.getAdminVerifications('pending');
  },

  // Host Operations
  async applyForHost(data: {
    fullName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    governmentId?: string;
  }): Promise<{ success: boolean; message: string; application?: HostApplication; error?: string }> {
    try {
      const res = await fetch('/api/host/apply', {
        method: 'POST',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(data)
      });
      const resData = await res.json();
      if (res.ok && resData.success) {
        return { success: true, message: resData.message, application: resData.application };
      }
      return { success: false, error: resData.error || resData.message || 'Application failed', message: resData.message };
    } catch (err: any) {
      return { success: false, error: err.message || 'Network error submitting application', message: err.message };
    }
  },

  async getHostApplicationStatus(): Promise<{ success: boolean; application?: HostApplication | null }> {
    return safeFetch('/api/host/application/status', {
      headers: getAuthHeaders()
    }, {
      success: true,
      application: null
    });
  },

  async becomeHost(): Promise<{ success: boolean; user: User; message: string }> {
    return safeFetch('/api/host/become', {
      method: 'POST',
      headers: getAuthHeaders()
    }, {
      success: false,
      user: {} as User,
      message: 'Failed to update host status.'
    });
  },

  async getHostListings(): Promise<{ success: boolean; listings: Property[]; count: number }> {
    return safeFetch('/api/host/listings', {
      headers: getAuthHeaders()
    }, {
      success: true,
      listings: NASHIK_PROPERTIES.slice(0, 2),
      count: 2
    });
  },

  async resubmitHostListing(propertyId: string): Promise<{ success: boolean; property: Property; message: string }> {
    return safeFetch(`/api/host/properties/${propertyId}/resubmit`, {
      method: 'POST',
      headers: getAuthHeaders()
    }, {
      success: false,
      property: {} as Property,
      message: 'Failed to resubmit listing.'
    });
  },

  // Bookings
  async getBookings(): Promise<{ success: boolean; bookings: Booking[] }> {
    return safeFetch('/api/bookings', {
      headers: getAuthHeaders()
    }, {
      success: true,
      bookings: []
    });
  },

  async createBooking(bookingData: {
    propertyId: string;
    guestName: string;
    guestEmail: string;
    guestPhone: string;
    checkInDate: string;
    checkOutDate: string;
    guestsCount: { adults: number; children: number };
    paymentMethod: string;
    specialRequests?: string;
  }): Promise<{ success: boolean; booking: Booking; message: string }> {
    return safeFetch('/api/bookings', {
      method: 'POST',
      headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(bookingData)
    }, {
      success: false,
      booking: {} as Booking,
      message: 'Failed to create booking.'
    });
  },

  async cancelBooking(bookingId: string): Promise<{ success: boolean; booking: Booking; message: string }> {
    return safeFetch(`/api/bookings/${bookingId}/cancel`, {
      method: 'PUT',
      headers: getAuthHeaders()
    }, {
      success: false,
      booking: {} as Booking,
      message: 'Failed to cancel booking.'
    });
  },

  // Wishlist
  async getWishlist(): Promise<{ success: boolean; wishlistIds: string[]; properties: Property[] }> {
    return safeFetch('/api/wishlist', {
      headers: getAuthHeaders()
    }, {
      success: true,
      wishlistIds: [],
      properties: []
    });
  },

  async toggleWishlist(propertyId: string): Promise<{ success: boolean; isSaved: boolean; wishlistIds: string[] }> {
    return safeFetch('/api/wishlist/toggle', {
      method: 'POST',
      headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ propertyId })
    }, {
      success: false,
      isSaved: false,
      wishlistIds: []
    });
  },

  // Conversations & Messages
  async getConversations(role?: 'host' | 'guest'): Promise<{ success: boolean; conversations: Conversation[] }> {
    const url = role ? `/api/conversations?role=${role}` : '/api/conversations';
    return safeFetch(url, {
      headers: getAuthHeaders()
    }, {
      success: true,
      conversations: INITIAL_CONVERSATIONS
    });
  },

  async startConversation(propertyId: string): Promise<{ success: boolean; conversation: Conversation }> {
    return safeFetch('/api/conversations/start', {
      method: 'POST',
      headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ propertyId })
    }, {
      success: true,
      conversation: {
        id: `conv-local-${propertyId}`,
        propertyId,
        propertyTitle: 'Nashik Stay',
        propertyImage: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80',
        hostId: 'user-host-1',
        hostName: 'Pandit Narayan Joshi',
        hostAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
        guestId: 'user-demo-1',
        guestName: 'Shrutika Dawange',
        lastMessage: 'Conversation started',
        lastMessageAt: 'Just now',
        unreadCount: 0
      }
    });
  },

  async getMessages(conversationId: string): Promise<{ success: boolean; messages: Message[] }> {
    return safeFetch(`/api/conversations/${conversationId}/messages`, {
      headers: getAuthHeaders()
    }, {
      success: true,
      messages: []
    });
  },

  async sendMessage(payload: { conversationId?: string; propertyId?: string; text: string }): Promise<{ success: boolean; message: Message; conversationId: string }> {
    return safeFetch('/api/messages', {
      method: 'POST',
      headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(payload)
    }, {
      success: false,
      message: {} as Message,
      conversationId: ''
    });
  },

  // Reviews
  async submitReview(reviewData: {
    propertyId: string;
    rating: number;
    categories: { cleanliness: number; location: number; communication: number; value: number; sanctity?: number };
    comment: string;
  }): Promise<{ success: boolean; review: Review; updatedRating: number }> {
    return safeFetch('/api/reviews', {
      method: 'POST',
      headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(reviewData)
    }, {
      success: false,
      review: {} as Review,
      updatedRating: 5.0
    });
  },

  // Report Listing
  async reportListing(data: { propertyId: string; reason: string; details: string; reportedByEmail?: string }): Promise<{ success: boolean; message: string }> {
    return safeFetch('/api/reports', {
      method: 'POST',
      headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(data)
    }, {
      success: false,
      message: 'Failed to submit report.'
    });
  },

  // Auth & Profile
  async getCurrentUser(): Promise<{ success: boolean; user: User | null }> {
    return safeFetch('/api/auth/me', {
      headers: getAuthHeaders()
    }, {
      success: false,
      user: null
    });
  },

  async login(email: string, password?: string): Promise<{ success: boolean; user?: User; token?: string; message?: string; error?: string }> {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (res.ok && data.success && data.token) {
        this.setToken(data.token);
        return { success: true, user: data.user, token: data.token, message: data.message };
      }
      return { 
        success: false, 
        error: data.error || data.message || 'Login failed. Please check your credentials.' 
      };
    } catch (err: any) {
      return { success: false, error: err.message || 'Network error during login.' };
    }
  },

  async signup(name: string, email: string, phone?: string, password?: string, confirmPassword?: string): Promise<{ success: boolean; user?: User; token?: string; message?: string; error?: string }> {
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, password, confirmPassword })
      });
      const data = await res.json();
      if (res.ok && data.success && data.token) {
        this.setToken(data.token);
        return { success: true, user: data.user, token: data.token, message: data.message };
      }
      return { 
        success: false, 
        error: data.error || data.message || 'Signup failed. Please try again.' 
      };
    } catch (err: any) {
      return { success: false, error: err.message || 'Network error during signup.' };
    }
  },

  async logout(): Promise<{ success: boolean; message: string }> {
    this.clearToken();
    return safeFetch('/api/auth/logout', {
      method: 'POST',
      headers: getAuthHeaders()
    }, {
      success: true,
      message: 'Logged out'
    });
  },

  async updateProfile(data: Partial<User>): Promise<{ success: boolean; user: User }> {
    return safeFetch('/api/auth/profile', {
      method: 'PUT',
      headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(data)
    }, {
      success: false,
      user: {} as User
    });
  },

  // Host Dashboard
  async getHostDashboard(): Promise<{
    success: boolean;
    stats: { activeListings: number; totalBookings: number; totalEarnings: number; pendingRequests: number; averageRating: number };
    listings: Property[];
    recentBookings: Booking[];
  }> {
    return safeFetch('/api/host/dashboard', {
      headers: getAuthHeaders()
    }, {
      success: true,
      stats: {
        activeListings: 0,
        totalBookings: 0,
        totalEarnings: 0,
        pendingRequests: 0,
        averageRating: 5.0
      },
      listings: [],
      recentBookings: []
    });
  },

  // Catalogs
  async getAmenities(): Promise<{ success: boolean; amenities: Amenity[] }> {
    return safeFetch('/api/amenities', {
      headers: getAuthHeaders()
    }, {
      success: true,
      amenities: AMENITIES_LIST
    });
  },

  async getLocations(): Promise<{ success: boolean; destinations: NashikDestination[] }> {
    return safeFetch('/api/destinations', {
      headers: getAuthHeaders()
    }, {
      success: true,
      destinations: NASHIK_DESTINATIONS
    });
  },

  // Notifications
  async getNotifications(): Promise<{ success: boolean; notifications: AppNotification[] }> {
    return safeFetch('/api/notifications', {
      headers: getAuthHeaders()
    }, {
      success: true,
      notifications: []
    });
  },

  async markNotificationRead(id: string): Promise<{ success: boolean }> {
    return safeFetch(`/api/notifications/${id}/read`, {
      method: 'PATCH',
      headers: getAuthHeaders()
    }, {
      success: true
    });
  },

  async markAllNotificationsRead(): Promise<{ success: boolean }> {
    return safeFetch('/api/notifications/read-all', {
      method: 'PATCH',
      headers: getAuthHeaders()
    }, {
      success: true
    });
  }
};
