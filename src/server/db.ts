import { MongoClient, Db } from 'mongodb';
import bcrypt from 'bcryptjs';
import { 
  NASHIK_PROPERTIES, 
  NASHIK_DESTINATIONS, 
  NASHIK_POINTS_OF_INTEREST, 
  INITIAL_REVIEWS, 
  INITIAL_CONVERSATIONS, 
  INITIAL_MESSAGES 
} from '../data/seedData.ts';
import { Property, Booking, Review, Conversation, Message, User, NashikDestination, NashikPointOfInterest, HostApplication, HostApplicationStatus, AppNotification } from '../types.ts';

// Pre-hashed default password 'kumbh2027' for seed users using bcrypt with 10 salt rounds
const DEFAULT_PASSWORD_HASH = bcrypt.hashSync('kumbh2027', 10);

// Initial in-memory state as resilient fallback
let memoryProperties: Property[] = [...NASHIK_PROPERTIES];
let memoryDestinations: NashikDestination[] = [...NASHIK_DESTINATIONS];
let memoryPois: NashikPointOfInterest[] = [...NASHIK_POINTS_OF_INTEREST];
let memoryReviews: Review[] = [...INITIAL_REVIEWS];
let memoryWishlist: string[] = ['stay-ramkund-heritage-wada', 'stay-trimbakeshwar-brahmagiri-resort'];
let memoryNotifications: AppNotification[] = [
  {
    id: 'notif-seed-1',
    userId: 'user-host-1',
    type: 'listing_approved',
    title: 'Listing Verified & Live',
    message: 'Your property "Godavari Heritage Wada & Kuti" has been audited and awarded the KumbhNivas Verified Stay badge.',
    propertyId: 'stay-ramkund-heritage-wada',
    propertyTitle: 'Godavari Heritage Wada & Kuti',
    isRead: false,
    createdAt: new Date(Date.now() - 3600000 * 12).toISOString()
  }
];
let memoryHostApplications: HostApplication[] = [
  {
    id: 'hostapp-demo-1',
    userId: 'user-demo-1',
    fullName: 'Shrutika Dawange',
    email: 'shrutikadawange07@gmail.com',
    phone: '+91 98234 56789',
    address: 'Plot 42, Ramwadi, Panchavati',
    city: 'Nashik',
    state: 'Maharashtra',
    governmentId: 'AADHAAR-XXXX-XXXX-9182',
    status: 'pending',
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString()
  }
];
let memoryBookings: Booking[] = [
  {
    id: 'book-nashik-1',
    bookingReference: 'KN-2026-7821',
    propertyId: 'stay-ramkund-heritage-wada',
    propertyTitle: 'Godavari Heritage Wada & Kuti',
    propertyImage: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80',
    propertyType: 'Heritage Wada Home',
    propertyLocation: 'Panchavati (Near Ramkund), Nashik',
    city: 'Nashik',
    lat: 20.0062,
    lng: 73.7938,
    hostName: 'Pandit Narayan Joshi',
    hostPhone: '+91 98230 45678',
    userId: 'user-demo-1',
    guestName: 'Shrutika Dawange',
    guestEmail: 'shrutikadawange07@gmail.com',
    guestPhone: '+91 98234 56789',
    checkInDate: '2026-03-12',
    checkOutDate: '2026-03-15',
    totalNights: 3,
    guestsCount: { adults: 2, children: 1 },
    pricing: {
      nightlyPrice: 3200,
      baseTotal: 9600,
      cleaningFee: 400,
      serviceFee: 480,
      taxes: 504,
      totalAmount: 10984
    },
    status: 'confirmed',
    paymentMethod: 'upi',
    paymentStatus: 'paid',
    specialRequests: 'Visiting for Godavari Snan and Kalaram temple morning aarti.',
    createdAt: new Date().toISOString()
  }
];
let memoryConversations: Conversation[] = [...INITIAL_CONVERSATIONS];
let memoryMessages: { [convId: string]: Message[] } = { ...INITIAL_MESSAGES };
let memoryReports: any[] = [];
let memoryUsers: (User & { passwordHash?: string; wishlist?: string[] })[] = [
  {
    id: 'user-demo-1',
    name: 'Shrutika Dawange',
    email: 'shrutikadawange07@gmail.com',
    phone: '+91 98234 56789',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    role: 'guest',
    isHost: false,
    phoneVerified: true,
    emailVerified: true,
    governmentIdVerified: true,
    memberSince: '2024',
    wishlist: ['stay-ramkund-heritage-wada', 'stay-trimbakeshwar-brahmagiri-resort'],
    passwordHash: DEFAULT_PASSWORD_HASH
  },
  {
    id: 'user-host-1',
    name: 'Pandit Narayan Joshi',
    email: 'narayan.joshi@kumbhnivas.in',
    phone: '+91 98230 45678',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    role: 'host',
    isHost: true,
    phoneVerified: true,
    emailVerified: true,
    governmentIdVerified: true,
    memberSince: '2022',
    wishlist: [],
    passwordHash: DEFAULT_PASSWORD_HASH
  },
  {
    id: 'user-admin-1',
    name: 'KumbhNivas Trust Admin',
    email: 'admin@kumbhnivas.in',
    phone: '+91 98222 11000',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80',
    role: 'admin',
    isHost: true,
    phoneVerified: true,
    emailVerified: true,
    governmentIdVerified: true,
    memberSince: '2020',
    wishlist: [],
    passwordHash: DEFAULT_PASSWORD_HASH
  },
  {
    id: 'user-admin-2',
    name: 'KumbhNivas Global Admin',
    email: 'admin@kumbhnivas.org',
    phone: '+91 98222 11001',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80',
    role: 'admin',
    isHost: true,
    phoneVerified: true,
    emailVerified: true,
    governmentIdVerified: true,
    memberSince: '2020',
    wishlist: [],
    passwordHash: DEFAULT_PASSWORD_HASH
  }
];

let memorySessions: Record<string, string> = {}; // token -> userId

let mongoClient: MongoClient | null = null;
let dbInstance: Db | null = null;
let isConnected = false;

export async function initDatabase(): Promise<{ isConnected: boolean; mode: 'mongodb' | 'memory' }> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.log('[KumbhNivas DB] No MONGODB_URI configured. Running in high-performance memory storage mode.');
    return { isConnected: false, mode: 'memory' };
  }

  try {
    mongoClient = new MongoClient(uri, {
      connectTimeoutMS: 5000,
      serverSelectionTimeoutMS: 5000
    });
    await mongoClient.connect();
    dbInstance = mongoClient.db('kumbhnivas');
    isConnected = true;
    console.log('[KumbhNivas DB] Successfully connected to MongoDB cluster.');

    // Ensure database indexes
    await ensureIndexes();

    // Seed initial collections if empty
    await seedCollectionsIfEmpty();

    return { isConnected: true, mode: 'mongodb' };
  } catch (err: any) {
    console.warn('[KumbhNivas DB] MongoDB connection could not be established; falling back to memory store:', err.message);
    isConnected = false;
    dbInstance = null;
    return { isConnected: false, mode: 'memory' };
  }
}

async function ensureIndexes() {
  if (!dbInstance) return;
  try {
    const usersCol = dbInstance.collection('users');
    await usersCol.createIndex({ email: 1 }, { unique: true, sparse: true });
    await usersCol.createIndex({ id: 1 }, { unique: true });

    const propsCol = dbInstance.collection('properties');
    await propsCol.createIndex({ id: 1 }, { unique: true });
    await propsCol.createIndex({ verificationStatus: 1 });
    await propsCol.createIndex({ ownerId: 1 });

    const hostAppCol = dbInstance.collection('hostApplications');
    await hostAppCol.createIndex({ id: 1 }, { unique: true });
    await hostAppCol.createIndex({ userId: 1 });
    await hostAppCol.createIndex({ status: 1 });

    const bookingsCol = dbInstance.collection('bookings');
    await bookingsCol.createIndex({ id: 1 }, { unique: true });
    await bookingsCol.createIndex({ userId: 1 });
    await bookingsCol.createIndex({ propertyId: 1 });

    const sessionsCol = dbInstance.collection('sessions');
    await sessionsCol.createIndex({ token: 1 }, { unique: true });

    const notifsCol = dbInstance.collection('notifications');
    await notifsCol.createIndex({ userId: 1 });
  } catch (err: any) {
    console.warn('[KumbhNivas DB] Note while ensuring indexes:', err.message);
  }
}

async function seedCollectionsIfEmpty() {
  if (!dbInstance) return;

  try {
    const usersCol = dbInstance.collection('users');
    const userCount = await usersCol.countDocuments();
    if (userCount === 0) {
      await usersCol.insertMany(memoryUsers);
      console.log(`[KumbhNivas DB] Seeded ${memoryUsers.length} users to MongoDB.`);
    }

    const propsCol = dbInstance.collection<Property>('properties');
    const propCount = await propsCol.countDocuments();
    if (propCount === 0) {
      await propsCol.insertMany(NASHIK_PROPERTIES);
      console.log(`[KumbhNivas DB] Seeded ${NASHIK_PROPERTIES.length} Nashik properties to MongoDB.`);
    }

    const destCol = dbInstance.collection<NashikDestination>('destinations');
    const destCount = await destCol.countDocuments();
    if (destCount === 0) {
      await destCol.insertMany(NASHIK_DESTINATIONS);
      console.log(`[KumbhNivas DB] Seeded ${NASHIK_DESTINATIONS.length} destinations to MongoDB.`);
    }

    const poiCol = dbInstance.collection<NashikPointOfInterest>('pois');
    const poiCount = await poiCol.countDocuments();
    if (poiCount === 0) {
      await poiCol.insertMany(NASHIK_POINTS_OF_INTEREST);
      console.log(`[KumbhNivas DB] Seeded ${NASHIK_POINTS_OF_INTEREST.length} points of interest to MongoDB.`);
    }

    const reviewsCol = dbInstance.collection<Review>('reviews');
    const revCount = await reviewsCol.countDocuments();
    if (revCount === 0) {
      await reviewsCol.insertMany(INITIAL_REVIEWS);
      console.log(`[KumbhNivas DB] Seeded ${INITIAL_REVIEWS.length} reviews to MongoDB.`);
    }

    const bookingsCol = dbInstance.collection<Booking>('bookings');
    const bookCount = await bookingsCol.countDocuments();
    if (bookCount === 0) {
      await bookingsCol.insertMany(memoryBookings);
    }

    const hostAppCol = dbInstance.collection<HostApplication>('hostApplications');
    const hostAppCount = await hostAppCol.countDocuments();
    if (hostAppCount === 0 && memoryHostApplications.length > 0) {
      await hostAppCol.insertMany(memoryHostApplications);
      console.log(`[KumbhNivas DB] Seeded ${memoryHostApplications.length} host applications to MongoDB.`);
    }

    const notifCol = dbInstance.collection<AppNotification>('notifications');
    const notifCount = await notifCol.countDocuments();
    if (notifCount === 0 && memoryNotifications.length > 0) {
      await notifCol.insertMany(memoryNotifications);
      console.log(`[KumbhNivas DB] Seeded ${memoryNotifications.length} notifications to MongoDB.`);
    }
  } catch (err: any) {
    console.error('[KumbhNivas DB] Error seeding MongoDB collections:', err.message);
  }
}

export const dbService = {
  // Properties
  async getProperties(): Promise<Property[]> {
    if (isConnected && dbInstance) {
      try {
        const docs = await dbInstance.collection<Property>('properties').find({}).toArray();
        return docs.map(d => {
          const { _id, ...rest } = d as any;
          const prop = rest as Property;
          prop.ownerId = prop.ownerId || prop.host?.id || 'user-host-1';
          return prop;
        });
      } catch (err) {
        console.warn('MongoDB query error, returning memory store', err);
      }
    }
    return memoryProperties.map(p => ({
      ...p,
      ownerId: p.ownerId || p.host?.id || 'user-host-1'
    }));
  },

  async getPropertyById(id: string): Promise<Property | null> {
    if (isConnected && dbInstance) {
      try {
        const doc = await dbInstance.collection<Property>('properties').findOne({ id });
        if (doc) {
          const { _id, ...rest } = doc as any;
          const prop = rest as Property;
          prop.ownerId = prop.ownerId || prop.host?.id || 'user-host-1';
          return prop;
        }
      } catch (err) {
        console.warn('MongoDB getPropertyById error', err);
      }
    }
    const mem = memoryProperties.find(p => p.id === id);
    if (!mem) return null;
    return {
      ...mem,
      ownerId: mem.ownerId || mem.host?.id || 'user-host-1'
    };
  },

  async addProperty(prop: Property): Promise<Property> {
    if (!prop.ownerId) {
      prop.ownerId = prop.host?.id || 'user-host-1';
    }
    memoryProperties.unshift(prop);
    if (isConnected && dbInstance) {
      try {
        await dbInstance.collection<Property>('properties').insertOne({ ...prop } as any);
      } catch (err) {
        console.warn('MongoDB insert property error', err);
      }
    }
    return prop;
  },

  async updateProperty(id: string, updates: Partial<Property>): Promise<Property | null> {
    const memIdx = memoryProperties.findIndex(p => p.id === id);
    if (memIdx > -1) {
      memoryProperties[memIdx] = {
        ...memoryProperties[memIdx],
        ...updates,
        id // ensure id cannot be modified
      };
    }

    if (isConnected && dbInstance) {
      try {
        const { id: _, _id: __, ...updateFields } = updates as any;
        await dbInstance.collection<Property>('properties').updateOne(
          { id },
          { $set: updateFields }
        );
      } catch (err) {
        console.warn('MongoDB updateProperty error', err);
      }
    }
    return this.getPropertyById(id);
  },

  async deleteProperty(id: string): Promise<boolean> {
    memoryProperties = memoryProperties.filter(p => p.id !== id);
    memoryWishlist = memoryWishlist.filter(wId => wId !== id);

    if (isConnected && dbInstance) {
      try {
        await dbInstance.collection<Property>('properties').deleteOne({ id });
        await dbInstance.collection('reviews').deleteMany({ propertyId: id });
        await dbInstance.collection('users').updateMany(
          {},
          { $pull: { wishlist: id } } as any
        );
      } catch (err) {
        console.warn('MongoDB deleteProperty error', err);
      }
    }
    return true;
  },

  async updatePropertyRating(propertyId: string, newRating: number, reviewCount: number) {
    const prop = memoryProperties.find(p => p.id === propertyId);
    if (prop) {
      prop.rating = newRating;
      prop.reviewCount = reviewCount;
    }
    if (isConnected && dbInstance) {
      try {
        await dbInstance.collection<Property>('properties').updateOne(
          { id: propertyId },
          { $set: { rating: newRating, reviewCount: reviewCount } }
        );
      } catch (err) {
        console.warn('MongoDB updatePropertyRating error', err);
      }
    }
  },

  // Destinations
  async getDestinations(): Promise<NashikDestination[]> {
    if (isConnected && dbInstance) {
      try {
        const docs = await dbInstance.collection<NashikDestination>('destinations').find({}).toArray();
        if (docs.length > 0) {
          return docs.map(d => {
            const { _id, ...rest } = d as any;
            return rest as NashikDestination;
          });
        }
      } catch (err) {
        console.warn('MongoDB getDestinations error', err);
      }
    }
    return memoryDestinations;
  },

  async getDestinationById(id: string): Promise<NashikDestination | null> {
    if (isConnected && dbInstance) {
      try {
        const doc = await dbInstance.collection<NashikDestination>('destinations').findOne({ id });
        if (doc) {
          const { _id, ...rest } = doc as any;
          return rest as NashikDestination;
        }
      } catch (err) {
        console.warn('MongoDB getDestinationById error', err);
      }
    }
    return memoryDestinations.find(d => d.id === id) || null;
  },

  // POIs
  async getPois(category?: string): Promise<NashikPointOfInterest[]> {
    let list = memoryPois;
    if (isConnected && dbInstance) {
      try {
        const query: any = category && category !== 'all' ? { category } : {};
        const docs = await dbInstance.collection<NashikPointOfInterest>('pois').find(query).toArray();
        if (docs.length > 0) {
          return docs.map(d => {
            const { _id, ...rest } = d as any;
            return rest as NashikPointOfInterest;
          });
        }
      } catch (err) {
        console.warn('MongoDB getPois error', err);
      }
    }
    if (category && category !== 'all') {
      list = list.filter(p => p.category === category);
    }
    return list;
  },

  // Bookings
  async getBookings(userId?: string): Promise<Booking[]> {
    if (isConnected && dbInstance) {
      try {
        const query = userId ? { userId } : {};
        const docs = await dbInstance.collection<Booking>('bookings').find(query).sort({ createdAt: -1 }).toArray();
        return docs.map(d => {
          const { _id, ...rest } = d as any;
          return rest as Booking;
        });
      } catch (err) {
        console.warn('MongoDB getBookings error', err);
      }
    }
    if (userId) {
      return memoryBookings.filter(b => b.userId === userId);
    }
    return memoryBookings;
  },

  async addBooking(booking: Booking): Promise<Booking> {
    memoryBookings.unshift(booking);
    if (isConnected && dbInstance) {
      try {
        await dbInstance.collection<Booking>('bookings').insertOne({ ...booking } as any);
      } catch (err) {
        console.warn('MongoDB addBooking error', err);
      }
    }
    return booking;
  },

  async cancelBooking(bookingId: string): Promise<Booking | null> {
    const booking = memoryBookings.find(b => b.id === bookingId);
    if (booking) {
      booking.status = 'cancelled';
    }
    if (isConnected && dbInstance) {
      try {
        await dbInstance.collection<Booking>('bookings').updateOne(
          { id: bookingId },
          { $set: { status: 'cancelled' } }
        );
      } catch (err) {
        console.warn('MongoDB cancelBooking error', err);
      }
    }
    return booking || null;
  },

  async checkAvailability(propertyId: string, checkIn: string, checkOut: string): Promise<{ available: boolean; bookedRanges: { checkIn: string; checkOut: string }[] }> {
    const targetStart = new Date(checkIn).getTime();
    const targetEnd = new Date(checkOut).getTime();
    
    const bookings = await this.getBookings();
    const activePropertyBookings = bookings.filter(b => 
      b.propertyId === propertyId && 
      b.status !== 'cancelled'
    );

    const bookedRanges = activePropertyBookings.map(b => ({
      checkIn: b.checkInDate,
      checkOut: b.checkOutDate
    }));

    const hasConflict = activePropertyBookings.some(b => {
      const bStart = new Date(b.checkInDate).getTime();
      const bEnd = new Date(b.checkOutDate).getTime();
      return targetStart < bEnd && targetEnd > bStart;
    });

    return {
      available: !hasConflict,
      bookedRanges
    };
  },

  // Reviews
  async getReviews(propertyId?: string): Promise<Review[]> {
    if (isConnected && dbInstance) {
      try {
        const query = propertyId ? { propertyId } : {};
        const docs = await dbInstance.collection<Review>('reviews').find(query).sort({ createdAt: -1 }).toArray();
        return docs.map(d => {
          const { _id, ...rest } = d as any;
          return rest as Review;
        });
      } catch (err) {
        console.warn('MongoDB getReviews error', err);
      }
    }
    if (propertyId) {
      return memoryReviews.filter(r => r.propertyId === propertyId);
    }
    return memoryReviews;
  },

  async addReview(review: Review): Promise<Review> {
    memoryReviews.unshift(review);
    if (isConnected && dbInstance) {
      try {
        await dbInstance.collection<Review>('reviews').insertOne({ ...review } as any);
      } catch (err) {
        console.warn('MongoDB addReview error', err);
      }
    }
    return review;
  },

  // Wishlist
  async getWishlist(userId?: string): Promise<string[]> {
    if (userId) {
      const user = await this.getUserById(userId);
      if (user && (user as any).wishlist) {
        return (user as any).wishlist;
      }
    }
    return memoryWishlist;
  },

  async toggleWishlist(propertyId: string, userId?: string): Promise<{ isSaved: boolean; wishlistIds: string[] }> {
    if (userId) {
      const user = await this.getUserById(userId);
      if (user) {
        let userWishlist: string[] = (user as any).wishlist || [];
        const idx = userWishlist.indexOf(propertyId);
        let isSaved = false;
        if (idx > -1) {
          userWishlist = userWishlist.filter(id => id !== propertyId);
          isSaved = false;
        } else {
          userWishlist.push(propertyId);
          isSaved = true;
        }
        await this.updateUser(userId, { ...user, wishlist: userWishlist } as any);
        return { isSaved, wishlistIds: userWishlist };
      }
    }

    const idx = memoryWishlist.indexOf(propertyId);
    let isSaved = false;
    if (idx > -1) {
      memoryWishlist.splice(idx, 1);
      isSaved = false;
    } else {
      memoryWishlist.push(propertyId);
      isSaved = true;
    }
    return { isSaved, wishlistIds: memoryWishlist };
  },

  // Conversations & Messages
  async getConversations(userId?: string, role?: string): Promise<Conversation[]> {
    if (isConnected && dbInstance) {
      try {
        let query: any = {};
        if (userId) {
          if (role === 'host') {
            query = { hostId: userId };
          } else if (role === 'guest') {
            query = { guestId: userId };
          } else {
            query = { $or: [{ guestId: userId }, { hostId: userId }] };
          }
        }
        const docs = await dbInstance.collection<Conversation>('conversations').find(query).toArray();
        if (docs.length > 0) {
          return docs.map(d => {
            const { _id, ...conv } = d as any;
            return conv as Conversation;
          });
        }
      } catch (err) {
        console.warn('MongoDB getConversations error', err);
      }
    }
    let list = [...memoryConversations];
    if (userId) {
      if (role === 'host') {
        list = list.filter(c => c.hostId === userId);
      } else if (role === 'guest') {
        list = list.filter(c => c.guestId === userId);
      } else {
        list = list.filter(c => c.guestId === userId || c.hostId === userId);
      }
    }
    return list;
  },

  async getMessages(conversationId: string): Promise<Message[]> {
    if (isConnected && dbInstance) {
      try {
        const docs = await dbInstance.collection<Message>('messages').find({ conversationId }).sort({ createdAt: 1 }).toArray();
        if (docs.length > 0) {
          return docs.map(d => {
            const { _id, ...msg } = d as any;
            return msg as Message;
          });
        }
      } catch (err) {
        console.warn('MongoDB getMessages error', err);
      }
    }
    return memoryMessages[conversationId] || [];
  },

  async getOrCreateConversation(params: {
    propertyId: string;
    guestUser: User;
  }): Promise<Conversation> {
    const { propertyId, guestUser } = params;
    const prop = (await this.getPropertyById(propertyId)) || memoryProperties[0];
    const hostId = prop.ownerId || prop.host?.id || 'user-host-1';
    
    // Check if conversation already exists between this guest and host for this property
    if (isConnected && dbInstance) {
      try {
        const existingDoc = await dbInstance.collection<Conversation>('conversations').findOne({
          propertyId,
          guestId: guestUser.id
        });
        if (existingDoc) {
          const { _id, ...conv } = existingDoc as any;
          return conv as Conversation;
        }
      } catch (err) {
        console.warn('MongoDB check conversation error', err);
      }
    }

    const existing = memoryConversations.find(c => 
      c.propertyId === propertyId && c.guestId === guestUser.id
    );

    if (existing) {
      return existing;
    }

    const host = (await this.getUserById(hostId)) || {
      id: hostId,
      name: prop.host.name,
      avatar: prop.host.avatar,
      phone: '+91 98230 45678'
    };

    const newConv: Conversation = {
      id: `conv-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      propertyId: prop.id,
      propertyTitle: prop.title,
      propertyImage: prop.images[0] || 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80',
      propertyLocation: `${prop.area}, Nashik`,
      propertyPrice: prop.pricePerNight,
      hostId: host.id,
      hostName: host.name,
      hostAvatar: host.avatar,
      hostPhone: host.phone,
      guestId: guestUser.id,
      guestName: guestUser.name,
      guestAvatar: guestUser.avatar,
      guestPhone: guestUser.phone,
      lastMessage: 'Started a conversation about this stay.',
      lastMessageAt: 'Just now',
      unreadCount: 0,
      unreadCountGuest: 0,
      unreadCountHost: 1
    };

    const welcomeMsg: Message = {
      id: `msg-welcome-${Date.now()}`,
      conversationId: newConv.id,
      senderId: host.id,
      senderName: host.name,
      senderAvatar: host.avatar,
      receiverId: guestUser.id,
      propertyId: prop.id,
      senderRole: 'host',
      text: `Namaskar ${guestUser.name.split(' ')[0]}! Welcome to KumbhNivas. How can I assist you with your pilgrimage stay at ${prop.title}?`,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isRead: true
    };

    memoryConversations.unshift(newConv);
    memoryMessages[newConv.id] = [welcomeMsg];

    if (isConnected && dbInstance) {
      try {
        await dbInstance.collection<Conversation>('conversations').insertOne({ ...newConv } as any);
        await dbInstance.collection<Message>('messages').insertOne({ ...welcomeMsg } as any);
      } catch (err) {
        console.warn('MongoDB create conversation error', err);
      }
    }

    return newConv;
  },

  async addMessage(msg: Message, propertyId?: string, user?: User): Promise<{ message: Message; conversationId: string }> {
    let convId = msg.conversationId;
    const sender = user || memoryUsers[0];
    
    if (!convId && propertyId) {
      const conv = await this.getOrCreateConversation({ propertyId, guestUser: sender });
      convId = conv.id;
    }

    if (!convId) {
      convId = memoryConversations[0]?.id || 'conv-1';
    }

    if (!memoryMessages[convId]) memoryMessages[convId] = [];

    const conv = memoryConversations.find(c => c.id === convId);
    const isSenderGuest = conv ? (conv.guestId === sender.id) : (sender.role === 'guest');
    const receiverId = conv ? (isSenderGuest ? conv.hostId : conv.guestId) : undefined;

    msg.conversationId = convId;
    msg.senderId = sender.id;
    msg.senderName = sender.name;
    msg.senderAvatar = sender.avatar;
    msg.receiverId = receiverId;
    msg.senderRole = isSenderGuest ? 'guest' : 'host';
    msg.propertyId = conv?.propertyId || propertyId;

    memoryMessages[convId].push(msg);

    if (conv) {
      conv.lastMessage = msg.text;
      conv.lastMessageAt = 'Just now';
      if (isSenderGuest) {
        conv.unreadCountHost = (conv.unreadCountHost || 0) + 1;
      } else {
        conv.unreadCountGuest = (conv.unreadCountGuest || 0) + 1;
      }
      conv.unreadCount = (conv.unreadCount || 0) + 1;
    }

    if (isConnected && dbInstance) {
      try {
        await dbInstance.collection<Message>('messages').insertOne({ ...msg } as any);
        await dbInstance.collection<Conversation>('conversations').updateOne(
          { id: convId },
          { 
            $set: { 
              lastMessage: msg.text,
              lastMessageAt: 'Just now'
            },
            $inc: isSenderGuest ? { unreadCountHost: 1, unreadCount: 1 } : { unreadCountGuest: 1, unreadCount: 1 }
          }
        );
      } catch (err) {
        console.warn('MongoDB addMessage error', err);
      }
    }

    return { message: msg, conversationId: convId };
  },

  // Admin and Moderation Stats
  async getAdminStats(): Promise<{
    pendingVerification: number;
    verifiedListings: number;
    rejectedListings: number;
    totalHosts: number;
    totalListings: number;
    totalUsers: number;
  }> {
    const allProperties = await this.getProperties();
    const allUsers = await this.getAllUsers();

    const totalListings = allProperties.length;
    const pendingVerification = allProperties.filter(p => (p.verificationStatus || 'pending') === 'pending').length;
    const verifiedListings = allProperties.filter(p => p.verificationStatus === 'verified').length;
    const rejectedListings = allProperties.filter(p => p.verificationStatus === 'rejected').length;
    const totalHosts = allUsers.filter(u => u.role === 'host' || u.isHost).length;
    const totalUsers = allUsers.length;

    return {
      pendingVerification,
      verifiedListings,
      rejectedListings,
      totalHosts,
      totalListings,
      totalUsers
    };
  },

  async getAllUsers(): Promise<User[]> {
    if (isConnected && dbInstance) {
      try {
        const docs = await dbInstance.collection('users').find({}).sort({ memberSince: -1 }).toArray();
        if (docs.length > 0) {
          return docs.map(d => {
            const { _id, passwordHash, ...user } = d as any;
            return user as User;
          });
        }
      } catch (err) {
        console.warn('MongoDB getAllUsers error', err);
      }
    }
    return memoryUsers.map(u => {
      const { passwordHash, ...user } = u;
      return user as User;
    });
  },

  // Reports
  async addReport(report: any): Promise<any> {
    memoryReports.unshift(report);
    if (isConnected && dbInstance) {
      try {
        await dbInstance.collection('reports').insertOne(report);
      } catch (err) {
        console.warn('MongoDB addReport error', err);
      }
    }
    return report;
  },

  // User Auth & Session Management
  async getUserById(id: string): Promise<User | null> {
    if (isConnected && dbInstance) {
      try {
        const doc = await dbInstance.collection('users').findOne({ id });
        if (doc) {
          const { _id, passwordHash, ...user } = doc as any;
          return user as User;
        }
      } catch (err) {
        console.warn('MongoDB getUserById error', err);
      }
    }
    const mem = memoryUsers.find(u => u.id === id);
    if (mem) {
      const { passwordHash, ...user } = mem;
      return user as User;
    }
    return null;
  },

  async getUserByToken(token: string): Promise<User | null> {
    let userId = memorySessions[token];
    if (!userId && isConnected && dbInstance) {
      try {
        const sessionDoc = await dbInstance.collection('sessions').findOne({ token });
        if (sessionDoc) {
          userId = sessionDoc.userId;
          memorySessions[token] = userId;
        }
      } catch (err) {
        console.warn('MongoDB get session error', err);
      }
    }
    if (!userId) return null;
    return this.getUserById(userId);
  },

  async findUserByEmail(email: string): Promise<(User & { passwordHash?: string; wishlist?: string[] }) | null> {
    const norm = email.toLowerCase().trim();
    if (isConnected && dbInstance) {
      try {
        const doc = await dbInstance.collection('users').findOne({ email: norm });
        if (doc) {
          const { _id, ...user } = doc as any;
          return user;
        }
      } catch (err) {
        console.warn('MongoDB findUserByEmail error', err);
      }
    }
    return memoryUsers.find(u => u.email.toLowerCase() === norm) || null;
  },

  async createUser(data: { name: string; email: string; phone?: string; password?: string }): Promise<{ user: User; token: string }> {
    const normEmail = data.email.toLowerCase().trim();
    if (!normEmail) {
      throw new Error('Email address is required.');
    }
    const existing = await this.findUserByEmail(normEmail);
    if (existing) {
      throw new Error('An account with this email address already exists. Please log in instead.');
    }

    if (!data.password || data.password.length < 6) {
      throw new Error('Password must be at least 6 characters long.');
    }

    // Hash password with bcrypt
    const passwordHash = await bcrypt.hash(data.password, 10);

    const newUser: User & { passwordHash?: string; wishlist: string[] } = {
      id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      name: data.name.trim() || 'Kumbh Pilgrim',
      email: normEmail,
      phone: data.phone?.trim() || '+91 98000 00000',
      avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(data.name || 'Pilgrim')}&backgroundColor=c85a17,1f2937`,
      role: 'guest',
      isHost: false,
      phoneVerified: true,
      emailVerified: true,
      governmentIdVerified: false,
      memberSince: new Date().getFullYear().toString(),
      wishlist: [],
      passwordHash
    };

    memoryUsers.unshift(newUser);
    const token = `kn_tok_${newUser.id}_${Date.now()}`;
    memorySessions[token] = newUser.id;

    if (isConnected && dbInstance) {
      try {
        await dbInstance.collection('users').insertOne({ ...newUser } as any);
        await dbInstance.collection('sessions').insertOne({ token, userId: newUser.id, createdAt: new Date() });
      } catch (err) {
        console.warn('MongoDB createUser error', err);
      }
    }

    const { passwordHash: _hash, ...safeUser } = newUser;
    return { user: safeUser as User, token };
  },

  async loginUser(email: string, password?: string): Promise<{ user: User; token: string }> {
    const normEmail = email.toLowerCase().trim();
    if (!normEmail) {
      throw new Error('Email address is required.');
    }
    if (!password) {
      throw new Error('Password is required.');
    }

    const existing = await this.findUserByEmail(normEmail);

    if (!existing) {
      throw new Error('No account found with this email. Please check your email or sign up.');
    }

    // Verify password with bcrypt
    if (existing.passwordHash) {
      const isMatch = await bcrypt.compare(password, existing.passwordHash);
      if (!isMatch) {
        throw new Error('Incorrect password. Please verify and try again.');
      }
    } else {
      // Legacy fallback check if any plain text was present
      if (password !== 'kumbh2027') {
        throw new Error('Incorrect password. Please verify and try again.');
      }
    }

    const token = `kn_tok_${existing.id}_${Date.now()}`;
    memorySessions[token] = existing.id;

    if (isConnected && dbInstance) {
      try {
        await dbInstance.collection('sessions').insertOne({ token, userId: existing.id, createdAt: new Date() });
      } catch (err) {
        console.warn('MongoDB save session error', err);
      }
    }

    const { passwordHash: _hash, ...safeUser } = existing;
    return { user: safeUser as User, token };
  },

  async logoutUser(token?: string) {
    if (token) {
      delete memorySessions[token];
      if (isConnected && dbInstance) {
        try {
          await dbInstance.collection('sessions').deleteOne({ token });
        } catch (err) {
          console.warn('MongoDB logout delete session error', err);
        }
      }
    }
  },

  async updateUser(userId: string, updates: Partial<User>): Promise<User | null> {
    const user = memoryUsers.find(u => u.id === userId);
    if (user) {
      Object.assign(user, updates);
    }
    if (isConnected && dbInstance) {
      try {
        await dbInstance.collection('users').updateOne(
          { id: userId },
          { $set: updates }
        );
      } catch (err) {
        console.warn('MongoDB updateUser error', err);
      }
    }
    return this.getUserById(userId);
  },

  // Host Applications Collection Methods
  async getHostApplications(): Promise<HostApplication[]> {
    if (isConnected && dbInstance) {
      try {
        const docs = await dbInstance.collection<HostApplication>('hostApplications').find({}).sort({ createdAt: -1 }).toArray();
        return docs.map(d => {
          const { _id, ...app } = d as any;
          return app as HostApplication;
        });
      } catch (err) {
        console.warn('MongoDB getHostApplications error', err);
      }
    }
    return [...memoryHostApplications].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  async getHostApplicationById(id: string): Promise<HostApplication | null> {
    if (isConnected && dbInstance) {
      try {
        const doc = await dbInstance.collection<HostApplication>('hostApplications').findOne({ id });
        if (doc) {
          const { _id, ...app } = doc as any;
          return app as HostApplication;
        }
      } catch (err) {
        console.warn('MongoDB getHostApplicationById error', err);
      }
    }
    return memoryHostApplications.find(a => a.id === id) || null;
  },

  async getHostApplicationByUserId(userId: string): Promise<HostApplication | null> {
    if (isConnected && dbInstance) {
      try {
        const doc = await dbInstance.collection<HostApplication>('hostApplications').findOne({ userId });
        if (doc) {
          const { _id, ...app } = doc as any;
          return app as HostApplication;
        }
      } catch (err) {
        console.warn('MongoDB getHostApplicationByUserId error', err);
      }
    }
    // Return latest application for user
    return memoryHostApplications.filter(a => a.userId === userId).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0] || null;
  },

  async createHostApplication(data: Omit<HostApplication, 'id' | 'status' | 'createdAt'>): Promise<HostApplication> {
    let govIdString: string | undefined = undefined;
    if (typeof data.governmentId === 'string') {
      govIdString = data.governmentId.trim() || undefined;
    } else if (data.governmentId && typeof data.governmentId === 'object') {
      const gObj = data.governmentId as any;
      govIdString = `${gObj.idType || 'ID'}: ${gObj.idNumber || ''}`.trim();
    }

    const newApp: HostApplication = {
      id: `hostapp_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      userId: data.userId,
      fullName: data.fullName.trim(),
      email: data.email.trim().toLowerCase(),
      phone: data.phone.trim(),
      address: data.address.trim(),
      city: data.city.trim(),
      state: data.state ? data.state.trim() : 'Maharashtra',
      governmentId: govIdString,
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    memoryHostApplications.unshift(newApp);
    if (isConnected && dbInstance) {
      try {
        await dbInstance.collection<HostApplication>('hostApplications').insertOne({ ...newApp } as any);
      } catch (err) {
        console.warn('MongoDB createHostApplication error', err);
      }
    }
    return newApp;
  },

  async updateHostApplicationStatus(
    id: string,
    status: HostApplicationStatus,
    adminUser?: { id: string; name: string },
    rejectionReason?: string
  ): Promise<HostApplication | null> {
    const app = memoryHostApplications.find(a => a.id === id);
    const updates: Partial<HostApplication> = {
      status,
      reviewedAt: new Date().toISOString(),
      reviewedBy: adminUser?.name || 'KumbhNivas Admin',
      rejectionReason: status === 'rejected' ? (rejectionReason?.trim() || 'Application does not meet current hosting criteria.') : undefined
    };

    if (app) {
      Object.assign(app, updates);
    }

    if (isConnected && dbInstance) {
      try {
        await dbInstance.collection<HostApplication>('hostApplications').updateOne(
          { id },
          { $set: updates }
        );
      } catch (err) {
        console.warn('MongoDB updateHostApplicationStatus error', err);
      }
    }

    const updatedApp = await this.getHostApplicationById(id);
    if (updatedApp && status === 'approved') {
      // Elevate the user role to 'host' and isHost: true
      await this.updateUser(updatedApp.userId, {
        role: 'host',
        isHost: true,
        governmentIdVerified: true
      });
    }

    return updatedApp;
  },

  // Notifications Methods
  async getNotifications(userId: string): Promise<AppNotification[]> {
    if (isConnected && dbInstance) {
      try {
        const docs = await dbInstance.collection<AppNotification>('notifications')
          .find({ userId })
          .sort({ createdAt: -1 })
          .toArray();
        return docs.map(d => {
          const { _id, ...notif } = d as any;
          return notif as AppNotification;
        });
      } catch (err) {
        console.warn('MongoDB getNotifications error', err);
      }
    }
    return memoryNotifications
      .filter(n => n.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  async createNotification(data: Omit<AppNotification, 'id' | 'createdAt' | 'isRead'>): Promise<AppNotification> {
    const newNotif: AppNotification = {
      id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      userId: data.userId,
      type: data.type,
      title: data.title,
      message: data.message,
      propertyId: data.propertyId,
      propertyTitle: data.propertyTitle,
      rejectionReason: data.rejectionReason,
      isRead: false,
      createdAt: new Date().toISOString()
    };

    memoryNotifications.unshift(newNotif);

    if (isConnected && dbInstance) {
      try {
        await dbInstance.collection<AppNotification>('notifications').insertOne({ ...newNotif } as any);
      } catch (err) {
        console.warn('MongoDB createNotification error', err);
      }
    }
    return newNotif;
  },

  async markNotificationAsRead(id: string, userId: string): Promise<boolean> {
    const memNotif = memoryNotifications.find(n => n.id === id && n.userId === userId);
    if (memNotif) {
      memNotif.isRead = true;
    }

    if (isConnected && dbInstance) {
      try {
        await dbInstance.collection<AppNotification>('notifications').updateOne(
          { id, userId },
          { $set: { isRead: true } }
        );
      } catch (err) {
        console.warn('MongoDB markNotificationAsRead error', err);
      }
    }
    return true;
  },

  async markAllNotificationsAsRead(userId: string): Promise<boolean> {
    memoryNotifications.forEach(n => {
      if (n.userId === userId) {
        n.isRead = true;
      }
    });

    if (isConnected && dbInstance) {
      try {
        await dbInstance.collection<AppNotification>('notifications').updateMany(
          { userId },
          { $set: { isRead: true } }
        );
      } catch (err) {
        console.warn('MongoDB markAllNotificationsAsRead error', err);
      }
    }
    return true;
  }
};
