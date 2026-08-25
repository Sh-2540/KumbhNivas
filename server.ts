import 'dotenv/config';
import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { AMENITIES_LIST } from './src/data/seedData.ts';
import { Property, Booking, Review, Message, User } from './src/types.ts';
import { initDatabase, dbService } from './src/server/db.ts';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '25mb' }));
  app.use(express.urlencoded({ extended: true, limit: '25mb' }));

  // Helper to extract authenticated user from Authorization header
  const getAuthUser = async (req: express.Request): Promise<User | null> => {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.startsWith('Bearer ')
      ? authHeader.substring(7)
      : (req.headers['x-auth-token'] as string | undefined);

    if (!token) return null;
    return dbService.getUserByToken(token);
  };

  // Authorization middlewares
  const requireAuth = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const user = await getAuthUser(req);
    if (!user) {
      return res.status(401).json({ success: false, error: '401 Unauthorized: Please log in to continue.' });
    }
    (req as any).user = user;
    next();
  };

  const requireHost = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const user = await getAuthUser(req);
    if (!user) {
      return res.status(401).json({ success: false, error: '401 Unauthorized: Please log in to continue.' });
    }
    if (user.role !== 'host' && user.role !== 'admin' && !user.isHost) {
      return res.status(403).json({ success: false, error: '403 Forbidden: Host privileges required.' });
    }
    (req as any).user = user;
    next();
  };

  const requireAdmin = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const user = await getAuthUser(req);
    if (!user) {
      return res.status(401).json({ success: false, error: '401 Unauthorized: Administrator authentication required.' });
    }
    if (user.role !== 'admin') {
      return res.status(403).json({ success: false, error: '403 Forbidden: Administrator role required.' });
    }
    (req as any).user = user;
    next();
  };

  // Initialize DB (MongoDB with resilient fallback)
  await initDatabase();

  // ================= API ROUTES =================

  // System Configuration (Google Maps API Key, etc.)
  app.get('/api/config', (req, res) => {
    res.json({
      success: true,
      googleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY || ''
    });
  });

  // --- Admin API Routes (Protected by backend role = 'admin') ---
  app.get('/api/admin/stats', requireAdmin, async (req, res) => {
    try {
      const stats = await dbService.getAdminStats();
      const hostApplications = await dbService.getHostApplications();
      const pendingHostApps = hostApplications.filter(a => a.status === 'pending').length;
      res.json({ success: true, stats: { ...stats, pendingHostApplications: pendingHostApps } });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Admin: View all host applications
  app.get('/api/admin/host-applications', requireAdmin, async (req, res) => {
    try {
      const { status } = req.query;
      let applications = await dbService.getHostApplications();
      if (status && typeof status === 'string' && status !== 'all') {
        applications = applications.filter(a => a.status === status);
      }
      res.json({ success: true, applications });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Admin: Approve a host application (Updates role to 'host')
  app.post('/api/admin/host-applications/:id/approve', requireAdmin, async (req, res) => {
    try {
      const authUser = (req as any).user as User;
      const application = await dbService.getHostApplicationById(req.params.id);
      if (!application) {
        return res.status(404).json({ success: false, error: 'Host application not found.' });
      }

      const updated = await dbService.updateHostApplicationStatus(req.params.id, 'approved', authUser);
      res.json({
        success: true,
        message: `Host application for ${application.fullName} approved successfully! User is now a KumbhNivas Host.`,
        application: updated
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Admin: Reject a host application with reason
  app.post('/api/admin/host-applications/:id/reject', requireAdmin, async (req, res) => {
    try {
      const authUser = (req as any).user as User;
      const { rejectionReason } = req.body;
      if (!rejectionReason || !rejectionReason.trim()) {
        return res.status(400).json({ success: false, error: 'Rejection reason is required.' });
      }

      const application = await dbService.getHostApplicationById(req.params.id);
      if (!application) {
        return res.status(404).json({ success: false, error: 'Host application not found.' });
      }

      const updated = await dbService.updateHostApplicationStatus(req.params.id, 'rejected', authUser, rejectionReason);
      res.json({
        success: true,
        message: `Host application for ${application.fullName} has been rejected.`,
        application: updated
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.get('/api/admin/verifications', requireAdmin, async (req, res) => {
    try {
      const { status } = req.query;
      let properties = await dbService.getProperties();
      if (status && typeof status === 'string' && status !== 'all') {
        properties = properties.filter(p => (p.verificationStatus || 'pending') === status);
      }
      res.json({ success: true, properties });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.get('/api/admin/users', requireAdmin, async (req, res) => {
    try {
      const users = await dbService.getAllUsers();
      res.json({ success: true, users });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.patch('/api/admin/properties/:id/verification', requireAdmin, async (req, res) => {
    try {
      const authUser = (req as any).user as User;
      const { status, rejectionReason, notes, physicalInspectionVerified, propertyOwnershipVerified } = req.body;

      if (!status || !['pending', 'verified', 'rejected', 'changes_requested'].includes(status)) {
        return res.status(400).json({ success: false, error: 'Invalid verification status' });
      }

      if ((status === 'rejected' || status === 'changes_requested') && !rejectionReason?.trim()) {
        return res.status(400).json({ 
          success: false, 
          error: status === 'rejected' 
            ? 'A specific rejection reason is required when rejecting a listing.' 
            : 'Specific feedback is required when requesting changes for a listing.' 
        });
      }

      const property = await dbService.getPropertyById(req.params.id);
      if (!property) {
        return res.status(404).json({ success: false, error: 'Listing not found' });
      }

      const currentInfo = property.verificationInfo || {
        status: property.verificationStatus || 'pending',
        hostIdVerified: true,
        phoneVerified: true,
        emailVerified: true
      };

      const now = new Date().toISOString();
      const updatedInfo = {
        ...currentInfo,
        status: status as any,
        reviewedAt: now,
        reviewedBy: authUser.name || 'KumbhNivas Trust Administrator',
        rejectionReason: (status === 'rejected' || status === 'changes_requested') ? rejectionReason.trim() : undefined,
        notes: notes || currentInfo.notes,
        propertyOwnershipVerified: propertyOwnershipVerified !== undefined ? Boolean(propertyOwnershipVerified) : currentInfo.propertyOwnershipVerified,
        physicalInspectionVerified: physicalInspectionVerified !== undefined ? Boolean(physicalInspectionVerified) : currentInfo.physicalInspectionVerified
      };

      const updated = await dbService.updateProperty(req.params.id, {
        verificationStatus: status as any,
        verifiedBy: status === 'verified' ? (authUser.name || 'Trust Administrator') : undefined,
        verifiedAt: status === 'verified' ? now : undefined,
        rejectionReason: (status === 'rejected' || status === 'changes_requested') ? rejectionReason.trim() : undefined,
        verificationInfo: updatedInfo,
        host: {
          ...property.host,
          isVerified: status === 'verified'
        }
      });

      // Save notification to MongoDB for host
      const hostUserId = property.ownerId || property.createdBy || property.host?.id || 'user-host-1';
      if (status === 'verified') {
        await dbService.createNotification({
          userId: hostUserId,
          type: 'listing_approved',
          title: 'Listing Approved & Live on KumbhNivas!',
          message: `Your property "${property.title}" has been verified by ${authUser.name || 'Trust Admin'} and is now live on the public website for pilgrims.`,
          propertyId: property.id,
          propertyTitle: property.title
        });
      } else if (status === 'rejected') {
        await dbService.createNotification({
          userId: hostUserId,
          type: 'listing_rejected',
          title: 'Listing Verification Rejected',
          message: `Your property "${property.title}" was not approved. Reason: ${rejectionReason.trim()}`,
          propertyId: property.id,
          propertyTitle: property.title,
          rejectionReason: rejectionReason.trim()
        });
      } else if (status === 'changes_requested') {
        await dbService.createNotification({
          userId: hostUserId,
          type: 'changes_requested',
          title: 'Changes Requested for Listing',
          message: `Revisions requested for "${property.title}": ${rejectionReason.trim()}. Please update your listing and resubmit for verification.`,
          propertyId: property.id,
          propertyTitle: property.title,
          rejectionReason: rejectionReason.trim()
        });
      }

      res.json({
        success: true,
        message: status === 'verified' 
          ? 'Listing has been verified and is now live on the public website.'
          : status === 'rejected'
          ? 'Listing rejected. Rejection reason has been saved and shared with the host.'
          : status === 'changes_requested'
          ? 'Change request sent to host with mandatory feedback.'
          : 'Listing placed in pending verification review.',
        property: updated
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // --- Host API Routes (Protected by backend role = 'host' / owner) ---
  // Submit Become a Host application
  const handleHostApplication = async (req: express.Request, res: express.Response) => {
    try {
      const authUser = (req as any).user as User;
      const { fullName, email, phone, address, city, state, governmentId } = req.body;

      if (!fullName || !fullName.trim()) {
        return res.status(400).json({ success: false, error: 'Full name is required.' });
      }
      if (!email || !email.trim()) {
        return res.status(400).json({ success: false, error: 'Email address is required.' });
      }
      if (!phone || !phone.trim()) {
        return res.status(400).json({ success: false, error: 'Phone number is required.' });
      }
      if (!address || !address.trim()) {
        return res.status(400).json({ success: false, error: 'Address is required.' });
      }
      if (!city || !city.trim()) {
        return res.status(400).json({ success: false, error: 'City is required.' });
      }
      if (!state || !state.trim()) {
        return res.status(400).json({ success: false, error: 'State is required.' });
      }

      // Check if there's already an active application
      const existingApp = await dbService.getHostApplicationByUserId(authUser.id);
      if (existingApp && existingApp.status === 'pending') {
        return res.status(400).json({ 
          success: false, 
          error: 'You already have a pending host application. Our Nashik trust administration team is reviewing it.' 
        });
      }

      const newApplication = await dbService.createHostApplication({
        userId: authUser.id,
        fullName,
        email,
        phone,
        address,
        city,
        state: state || 'Maharashtra',
        governmentId
      });

      res.status(201).json({
        success: true,
        message: 'Your host application has been submitted successfully! An administrator will review and approve your application shortly.',
        application: newApplication
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  };

  app.post('/api/host/apply', requireAuth, handleHostApplication);
  app.post('/api/host-applications', requireAuth, handleHostApplication);

  // Get current user's host application status
  app.get('/api/host/application/status', requireAuth, async (req, res) => {
    try {
      const authUser = (req as any).user as User;
      const application = await dbService.getHostApplicationByUserId(authUser.id);
      res.json({
        success: true,
        application: application || null
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Legacy fast-become fallback or direct promotion (retains backward compatibility if needed)
  app.post('/api/host/become', requireAuth, async (req, res) => {
    try {
      const authUser = (req as any).user as User;
      const updatedUser = await dbService.updateUser(authUser.id, {
        isHost: true,
        role: authUser.role === 'admin' ? 'admin' : 'host'
      });
      res.json({
        success: true,
        message: 'You are now registered as a KumbhNivas Host!',
        user: updatedUser
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.get('/api/host/listings', requireHost, async (req, res) => {
    try {
      const authUser = (req as any).user as User;
      const allProperties = await dbService.getProperties();
      const myListings = allProperties.filter(p => (p.ownerId === authUser.id || p.host?.id === authUser.id));
      res.json({
        success: true,
        listings: myListings,
        count: myListings.length
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.post('/api/host/properties/:id/resubmit', requireHost, async (req, res) => {
    try {
      const authUser = (req as any).user as User;
      const property = await dbService.getPropertyById(req.params.id);
      if (!property) {
        return res.status(404).json({ success: false, error: 'Listing not found' });
      }

      const ownerId = property.ownerId || property.host?.id;
      if (ownerId !== authUser.id && authUser.role !== 'admin') {
        return res.status(403).json({ success: false, error: 'Forbidden: You can only resubmit your own listing.' });
      }

      const currentInfo = property.verificationInfo || {
        status: 'pending',
        hostIdVerified: true,
        phoneVerified: true,
        emailVerified: true
      };

      const updated = await dbService.updateProperty(req.params.id, {
        verificationStatus: 'pending',
        rejectionReason: undefined,
        verificationInfo: {
          ...currentInfo,
          status: 'pending',
          submittedAt: new Date().toISOString(),
          rejectionReason: undefined,
          notes: 'Resubmitted by host for review'
        }
      });

      res.json({
        success: true,
        message: 'Your listing has been resubmitted for verification review.',
        property: updated
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // 1. GET /api/destinations - Explore Nashik Destinations
  app.get('/api/destinations', async (req, res) => {
    try {
      const destinations = await dbService.getDestinations();
      res.json({
        success: true,
        destinations
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.get('/api/destinations/:id', async (req, res) => {
    try {
      const dest = await dbService.getDestinationById(req.params.id);
      if (!dest) {
        return res.status(404).json({ success: false, message: 'Destination not found' });
      }
      const allProperties = await dbService.getProperties();
      // Only include verified properties on public destination pages
      const properties = allProperties.filter(p => (p.verificationStatus || 'verified') === 'verified');
      // Find nearby properties matching destination
      const nearbyProperties = properties.filter(p => 
        p.area.toLowerCase().includes(dest.name.toLowerCase()) ||
        p.title.toLowerCase().includes(dest.name.toLowerCase()) ||
        p.description.toLowerCase().includes(dest.name.toLowerCase())
      );
      res.json({
        success: true,
        destination: dest,
        nearbyProperties: nearbyProperties.length > 0 ? nearbyProperties : properties.slice(0, 3)
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // 2. GET /api/pois - Nashik Points of Interest
  app.get('/api/pois', async (req, res) => {
    try {
      const { category } = req.query;
      const pois = await dbService.getPois(typeof category === 'string' ? category : undefined);
      res.json({
        success: true,
        pois,
        count: pois.length
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // 3. GET /api/properties - search, filter, query
  app.get('/api/properties', async (req, res) => {
    try {
      const {
        search,
        destination,
        category,
        minPrice,
        maxPrice,
        guests,
        bedrooms,
        amenities,
        minRating,
        instantBook,
        freeCancellation,
        all
      } = req.query;

      const authUser = await getAuthUser(req);
      const isAdmin = authUser?.role === 'admin';
      const showAll = all === 'true' && isAdmin;

      let properties = await dbService.getProperties();
      let filtered = [...properties];

      // Verification filter: Only approved/verified listings appear on public website
      if (!showAll) {
        filtered = filtered.filter(p => {
          const status = p.verificationStatus || p.verificationInfo?.status || 'verified';
          if (status === 'verified') return true;
          // Logged in owner can see their own listing
          if (authUser && (p.ownerId === authUser.id || p.createdBy === authUser.id || p.host?.id === authUser.id)) {
            return true;
          }
          return false;
        });
      }

      if (destination && typeof destination === 'string' && destination !== 'all') {
        const destLower = destination.toLowerCase();
        filtered = filtered.filter(p => 
          p.area.toLowerCase().includes(destLower) ||
          p.title.toLowerCase().includes(destLower) ||
          p.description.toLowerCase().includes(destLower)
        );
      }

      if (category && typeof category === 'string' && category !== 'all') {
        filtered = filtered.filter(p => p.category === category);
      }

      if (search && typeof search === 'string') {
        const q = search.toLowerCase().trim();
        filtered = filtered.filter(p => 
          p.title.toLowerCase().includes(q) ||
          p.area.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.tagline.toLowerCase().includes(q)
        );
      }

      if (minPrice) {
        filtered = filtered.filter(p => p.pricePerNight >= Number(minPrice));
      }

      if (maxPrice) {
        filtered = filtered.filter(p => p.pricePerNight <= Number(maxPrice));
      }

      if (guests) {
        filtered = filtered.filter(p => p.guestCapacity >= Number(guests));
      }

      if (bedrooms) {
        filtered = filtered.filter(p => p.bedrooms >= Number(bedrooms));
      }

      if (minRating) {
        filtered = filtered.filter(p => p.rating >= Number(minRating));
      }

      if (instantBook === 'true') {
        filtered = filtered.filter(p => p.isInstantBook);
      }

      if (freeCancellation === 'true') {
        filtered = filtered.filter(p => p.isFreeCancellation);
      }

      if (amenities && typeof amenities === 'string') {
        const amenityIds = amenities.split(',').filter(Boolean);
        if (amenityIds.length > 0) {
          filtered = filtered.filter(p => 
            amenityIds.every(aId => p.amenities.includes(aId))
          );
        }
      }

      // Sanitize private host contact details for public/guest viewers
      const sanitizedProperties = filtered.map(p => {
        const isPrivileged = isAdmin || (authUser && (p.ownerId === authUser.id || p.createdBy === authUser.id || p.host?.id === authUser.id));
        if (isPrivileged) return p;
        const sanitizedHost = { ...p.host };
        delete (sanitizedHost as any).phone;
        delete (sanitizedHost as any).email;
        const copy: any = { ...p, host: sanitizedHost };
        delete copy.contactNumber;
        return copy;
      });

      res.json({
        success: true,
        count: sanitizedProperties.length,
        properties: sanitizedProperties
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // 4. GET /api/properties/:id
  app.get('/api/properties/:id', async (req, res) => {
    try {
      const property = await dbService.getPropertyById(req.params.id);
      if (!property) {
        return res.status(404).json({ success: false, message: 'Property not found' });
      }

      const authUser = await getAuthUser(req);
      const isVerified = (property.verificationStatus || 'verified') === 'verified';
      const isOwner = authUser && (property.ownerId === authUser.id || property.createdBy === authUser.id || property.host?.id === authUser.id);
      const isAdmin = authUser?.role === 'admin';

      // Non-verified listings are strictly restricted to the listing owner and admins
      if (!isVerified && !isOwner && !isAdmin) {
        return res.status(403).json({
          success: false,
          message: 'This accommodation is currently undergoing trust verification and is not publicly visible.'
        });
      }

      // Sanitize host contact details for guests (admins and owners retain full contact access)
      let sanitizedProperty = property;
      if (!isAdmin && !isOwner) {
        const sanitizedHost = { ...property.host };
        delete (sanitizedHost as any).phone;
        delete (sanitizedHost as any).email;
        sanitizedProperty = {
          ...property,
          host: sanitizedHost
        };
        delete (sanitizedProperty as any).contactNumber;
      }

      const reviews = await dbService.getReviews(property.id);
      res.json({
        success: true,
        property: sanitizedProperty,
        reviews
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // 4b. GET /api/properties/:id/availability
  app.get('/api/properties/:id/availability', async (req, res) => {
    try {
      const { checkIn, checkOut } = req.query;
      if (!checkIn || !checkOut) {
        return res.status(400).json({ success: false, error: 'checkIn and checkOut dates are required' });
      }
      const availability = await dbService.checkAvailability(
        req.params.id, 
        checkIn as string, 
        checkOut as string
      );
      res.json({
        success: true,
        propertyId: req.params.id,
        ...availability
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // 5. POST /api/properties (Create Stay - APPROVED HOSTS ONLY)
  app.post('/api/properties', requireHost, async (req, res) => {
    try {
      const data = req.body;
      const authUser = (req as any).user as User;
      const hostName = authUser?.name || 'KumbhNivas Host';
      const hostId = authUser?.id || 'usr-host-1';
      const hostAvatar = authUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80';

      const newProperty: Property = {
        id: `stay-${Date.now().toString().slice(-6)}`,
        ownerId: hostId,
        createdBy: hostId,
        title: data.title || 'Nashik Heritage Stay',
        tagline: data.tagline || `Peaceful accommodation in ${data.area || 'Nashik'}`,
        description: data.description || 'Welcome to our comfortable stay in Nashik.',
        category: data.category || 'homes',
        propertyType: data.propertyType || 'Heritage Wada Home',
        city: 'Nashik',
        area: data.area || 'Panchavati',
        address: data.address || `${data.area || 'Panchavati'}, Nashik`,
        contactNumber: data.contactNumber || authUser?.phone || '',
        mapUrl: data.mapUrl || data.googleMapsUrl || '',
        googleMapsUrl: data.googleMapsUrl || data.mapUrl || '',
        checkInTime: data.checkInTime || '12:00 PM',
        checkOutTime: data.checkOutTime || '10:00 AM',
        isApproximateLocation: Boolean(data.isApproximateLocation),
        lat: Number(data.lat) || 20.0053,
        lng: Number(data.lng) || 73.7915,
        distanceToGhats: data.distanceToGhats || '500m to Ramkund Ghat',
        pricePerNight: Number(data.pricePerNight) || 2800,
        cleaningFee: Number(data.cleaningFee) || 350,
        serviceFeeRate: 0.05,
        guestCapacity: Number(data.guestCapacity) || 4,
        bedrooms: Number(data.bedrooms) || 2,
        beds: Number(data.beds) || 2,
        bathrooms: Number(data.bathrooms) || 1,
        images: data.images && data.images.length > 0 ? data.images : [
          'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1000&q=80'
        ],
        imageMeta: data.imageMeta || (data.images ? data.images.map((url: string, idx: number) => ({
          id: `img-${Date.now()}-${idx}`,
          url,
          isPrimary: idx === 0,
          sortOrder: idx
        })) : undefined),
        verificationStatus: 'pending',
        verificationInfo: {
          status: 'pending',
          hostIdVerified: true,
          phoneVerified: Boolean(authUser?.phoneVerified),
          emailVerified: Boolean(authUser?.emailVerified),
          propertyOwnershipVerified: false,
          physicalInspectionVerified: false,
          submittedAt: new Date().toISOString()
        },
        host: {
          id: hostId,
          name: hostName,
          avatar: hostAvatar,
          isSuperhost: false,
          isVerified: false, // Only verified after KumbhNivas trust review
          phoneVerified: Boolean(authUser?.phoneVerified),
          emailVerified: Boolean(authUser?.emailVerified),
          joinedYear: new Date().getFullYear(),
          responseRate: '100%',
          responseTime: 'within 15 minutes',
          languages: ['Marathi', 'Hindi', 'English'],
          bio: 'Host on KumbhNivas welcoming travellers with authentic Nashik warmth.'
        },
        amenities: data.amenities || ['sattvic-food', 'hot-water', 'wifi', 'parking'],
        houseRules: data.houseRules || ['Strictly pure vegetarian', 'Quiet hours 10 PM to 5 AM', 'Valid ID required at check-in'],
        kumbhGuidelines: data.kumbhGuidelines || ['Assistance with Ramkund & Trimbak snan schedules'],
        rating: 5.0,
        reviewCount: 1,
        isInstantBook: data.isInstantBook !== undefined ? data.isInstantBook : true,
        isFreeCancellation: true,
        createdAt: new Date().toISOString()
      };

      await dbService.addProperty(newProperty);
      res.status(201).json({
        success: true,
        message: 'Your Nashik stay has been listed and is currently pending verification!',
        property: newProperty
      });
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message });
    }
  });

  // 5b. PUT /api/properties/:id (Edit Stay - OWNER ONLY)
  app.put('/api/properties/:id', async (req, res) => {
    try {
      const authUser = await getAuthUser(req);
      if (!authUser) {
        return res.status(401).json({ success: false, error: 'Authentication required' });
      }

      const property = await dbService.getPropertyById(req.params.id);
      if (!property) {
        return res.status(404).json({ success: false, error: 'Listing not found' });
      }

      const ownerId = property.ownerId || property.host?.id || property.createdBy;
      if (ownerId !== authUser.id && authUser.role !== 'admin') {
        return res.status(403).json({ success: false, error: 'Forbidden: Only the owner can edit this listing' });
      }

      const updates: Partial<Property> = {};
      const {
        title,
        tagline,
        description,
        category,
        propertyType,
        city,
        area,
        address,
        contactNumber,
        mapUrl,
        googleMapsUrl,
        checkInTime,
        checkOutTime,
        isApproximateLocation,
        lat,
        lng,
        distanceToGhats,
        pricePerNight,
        cleaningFee,
        guestCapacity,
        bedrooms,
        beds,
        bathrooms,
        images,
        imageMeta,
        amenities,
        houseRules,
        kumbhGuidelines,
        isInstantBook,
        isFreeCancellation
      } = req.body;

      if (title !== undefined) updates.title = title;
      if (tagline !== undefined) updates.tagline = tagline;
      if (description !== undefined) updates.description = description;
      if (category !== undefined) updates.category = category;
      if (propertyType !== undefined) updates.propertyType = propertyType;
      if (city !== undefined) updates.city = city;
      if (area !== undefined) updates.area = area;
      if (address !== undefined) updates.address = address;
      if (contactNumber !== undefined) updates.contactNumber = contactNumber;
      if (mapUrl !== undefined) updates.mapUrl = mapUrl;
      if (googleMapsUrl !== undefined) updates.googleMapsUrl = googleMapsUrl;
      if (checkInTime !== undefined) updates.checkInTime = checkInTime;
      if (checkOutTime !== undefined) updates.checkOutTime = checkOutTime;
      if (isApproximateLocation !== undefined) updates.isApproximateLocation = Boolean(isApproximateLocation);
      if (lat !== undefined) updates.lat = Number(lat);
      if (lng !== undefined) updates.lng = Number(lng);
      if (distanceToGhats !== undefined) updates.distanceToGhats = distanceToGhats;
      if (pricePerNight !== undefined) updates.pricePerNight = Number(pricePerNight);
      if (cleaningFee !== undefined) updates.cleaningFee = Number(cleaningFee);
      if (guestCapacity !== undefined) updates.guestCapacity = Number(guestCapacity);
      if (bedrooms !== undefined) updates.bedrooms = Number(bedrooms);
      if (beds !== undefined) updates.beds = Number(beds);
      if (bathrooms !== undefined) updates.bathrooms = Number(bathrooms);
      if (images !== undefined && Array.isArray(images) && images.length > 0) {
        updates.images = images;
      }
      if (imageMeta !== undefined) {
        updates.imageMeta = imageMeta;
      }
      if (amenities !== undefined && Array.isArray(amenities)) updates.amenities = amenities;
      if (houseRules !== undefined && Array.isArray(houseRules)) updates.houseRules = houseRules;
      if (kumbhGuidelines !== undefined && Array.isArray(kumbhGuidelines)) updates.kumbhGuidelines = kumbhGuidelines;
      if (isInstantBook !== undefined) updates.isInstantBook = Boolean(isInstantBook);
      if (isFreeCancellation !== undefined) updates.isFreeCancellation = Boolean(isFreeCancellation);

      const updated = await dbService.updateProperty(req.params.id, updates);
      res.json({
        success: true,
        message: 'Listing updated successfully',
        property: updated
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // 5c. DELETE /api/properties/:id (Delete Stay - OWNER ONLY)
  app.delete('/api/properties/:id', async (req, res) => {
    try {
      const authUser = await getAuthUser(req);
      if (!authUser) {
        return res.status(401).json({ success: false, error: 'Authentication required' });
      }

      const property = await dbService.getPropertyById(req.params.id);
      if (!property) {
        return res.status(404).json({ success: false, error: 'Listing not found' });
      }

      const ownerId = property.ownerId || property.host?.id;
      if (ownerId !== authUser.id) {
        return res.status(403).json({ success: false, error: 'Forbidden: Only the owner can delete this listing' });
      }

      await dbService.deleteProperty(req.params.id);
      res.json({
        success: true,
        message: 'Listing deleted successfully'
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // 5d. POST /api/upload - Direct Multi-Image Property Upload
  app.post('/api/upload', async (req, res) => {
    try {
      const { images, image, caption } = req.body;
      const uploadedList: any[] = [];

      const rawItems = Array.isArray(images) ? images : (image ? [{ image, caption }] : []);

      if (rawItems.length === 0) {
        return res.status(400).json({ success: false, error: 'No image data provided' });
      }

      for (let i = 0; i < rawItems.length; i++) {
        const item = rawItems[i];
        const rawData = typeof item === 'string' ? item : item.image || item.url;
        const itemCaption = typeof item === 'object' ? item.caption : caption;
        const fileName = typeof item === 'object' ? item.fileName : undefined;
        const fileSize = typeof item === 'object' ? item.fileSize : undefined;

        if (!rawData) continue;

        const imgId = `img_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
        
        uploadedList.push({
          id: imgId,
          url: rawData,
          storageKey: `property_photos/${imgId}.webp`,
          caption: itemCaption || '',
          isPrimary: i === 0,
          sortOrder: i,
          fileName: fileName || `property_photo_${i + 1}.jpg`,
          fileSize: fileSize || (rawData.length > 500 ? Math.round(rawData.length * 0.75) : 102400)
        });
      }

      res.status(201).json({
        success: true,
        message: `${uploadedList.length} image(s) processed successfully`,
        images: uploadedList
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // 5e. PATCH /api/properties/:id/verification (Admin/Trust Team Verification Review)
  app.patch('/api/properties/:id/verification', requireAdmin, async (req, res) => {
    try {
      const authUser = (req as any).user as User;
      const { status, rejectionReason, notes, physicalInspectionVerified, propertyOwnershipVerified } = req.body;
      if (!status || !['pending', 'verified', 'rejected', 'changes_requested'].includes(status)) {
        return res.status(400).json({ success: false, error: 'Invalid verification status' });
      }

      if ((status === 'rejected' || status === 'changes_requested') && !rejectionReason?.trim()) {
        return res.status(400).json({ 
          success: false, 
          error: status === 'rejected' 
            ? 'A specific rejection reason is required when rejecting a listing.' 
            : 'Specific feedback is required when requesting changes for a listing.' 
        });
      }

      const property = await dbService.getPropertyById(req.params.id);
      if (!property) {
        return res.status(404).json({ success: false, error: 'Listing not found' });
      }

      const currentInfo = property.verificationInfo || {
        status: property.verificationStatus || 'pending',
        hostIdVerified: true,
        phoneVerified: true,
        emailVerified: true
      };

      const updatedInfo = {
        ...currentInfo,
        status: status as 'pending' | 'verified' | 'rejected',
        reviewedAt: new Date().toISOString(),
        reviewedBy: authUser.name || 'KumbhNivas Trust Moderator',
        rejectionReason: status === 'rejected' ? (rejectionReason || 'Please upload authentic clear photos of the property.') : undefined,
        notes: notes || currentInfo.notes,
        propertyOwnershipVerified: propertyOwnershipVerified !== undefined ? Boolean(propertyOwnershipVerified) : currentInfo.propertyOwnershipVerified,
        physicalInspectionVerified: physicalInspectionVerified !== undefined ? Boolean(physicalInspectionVerified) : currentInfo.physicalInspectionVerified
      };

      const updated = await dbService.updateProperty(req.params.id, {
        verificationStatus: status as any,
        verifiedBy: status === 'verified' ? (authUser.name || 'Trust Moderator') : undefined,
        verifiedAt: status === 'verified' ? new Date().toISOString() : undefined,
        rejectionReason: (status === 'rejected' || status === 'changes_requested') ? rejectionReason?.trim() : undefined,
        verificationInfo: updatedInfo,
        host: {
          ...property.host,
          isVerified: status === 'verified'
        }
      });

      // Notify host
      const hostUserId = property.ownerId || property.createdBy || property.host?.id || 'user-host-1';
      if (status === 'verified') {
        await dbService.createNotification({
          userId: hostUserId,
          type: 'listing_approved',
          title: 'Listing Approved & Live!',
          message: `Your accommodation "${property.title}" has been verified and is now live on the public website.`,
          propertyId: property.id,
          propertyTitle: property.title
        });
      } else if (status === 'rejected') {
        await dbService.createNotification({
          userId: hostUserId,
          type: 'listing_rejected',
          title: 'Listing Verification Rejected',
          message: `Your property "${property.title}" was not approved. Reason: ${rejectionReason?.trim() || 'Did not meet listing standards.'}`,
          propertyId: property.id,
          propertyTitle: property.title,
          rejectionReason: rejectionReason?.trim()
        });
      } else if (status === 'changes_requested') {
        await dbService.createNotification({
          userId: hostUserId,
          type: 'changes_requested',
          title: 'Changes Requested for Listing',
          message: `Revisions requested for "${property.title}": ${rejectionReason?.trim()}. Please edit and resubmit.`,
          propertyId: property.id,
          propertyTitle: property.title,
          rejectionReason: rejectionReason?.trim()
        });
      }

      res.json({
        success: true,
        message: `Property status updated to "${status}"`,
        property: updated
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // 5f. GET /api/admin/verification-queue (Listings Pending/Review queue)
  app.get('/api/admin/verification-queue', requireAdmin, async (req, res) => {
    try {
      const properties = await dbService.getProperties();
      res.json({
        success: true,
        properties
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Notifications API Routes
  app.get('/api/notifications', async (req, res) => {
    try {
      const user = await getAuthUser(req);
      if (!user) {
        return res.json({ success: true, notifications: [] });
      }
      const notifications = await dbService.getNotifications(user.id);
      res.json({
        success: true,
        notifications
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.patch('/api/notifications/:id/read', async (req, res) => {
    try {
      const user = await getAuthUser(req);
      if (!user) {
        return res.status(401).json({ success: false, error: 'Authentication required' });
      }
      await dbService.markNotificationAsRead(req.params.id, user.id);
      res.json({ success: true, message: 'Notification marked as read' });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.patch('/api/notifications/read-all', async (req, res) => {
    try {
      const user = await getAuthUser(req);
      if (!user) {
        return res.status(401).json({ success: false, error: 'Authentication required' });
      }
      await dbService.markAllNotificationsAsRead(user.id);
      res.json({ success: true, message: 'All notifications marked as read' });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // 6. GET /api/bookings - Returns bookings for authenticated user
  app.get('/api/bookings', async (req, res) => {
    try {
      const user = await getAuthUser(req);
      if (!user) {
        return res.json({
          success: true,
          bookings: []
        });
      }
      const bookings = await dbService.getBookings(user.id);
      res.json({
        success: true,
        bookings
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // 7. POST /api/bookings
  app.post('/api/bookings', async (req, res) => {
    try {
      const {
        propertyId,
        guestName,
        guestEmail,
        guestPhone,
        checkInDate,
        checkOutDate,
        guestsCount,
        paymentMethod,
        specialRequests
      } = req.body;

      const prop = await dbService.getPropertyById(propertyId);
      if (!prop) {
        return res.status(404).json({ success: false, message: 'Property not found' });
      }

      const user = await getAuthUser(req);
      const d1 = new Date(checkInDate);
      const d2 = new Date(checkOutDate);
      const diffTime = Math.abs(d2.getTime() - d1.getTime());
      const nights = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

      const baseTotal = prop.pricePerNight * nights;
      const cleaning = prop.cleaningFee;
      const service = Math.round(baseTotal * prop.serviceFeeRate);
      const taxes = Math.round((baseTotal + cleaning + service) * 0.05);
      const totalAmount = baseTotal + cleaning + service + taxes;

      const randomNum = Math.floor(1000 + Math.random() * 9000);
      const ref = `KN-NSK-${new Date().getFullYear()}-${randomNum}`;

      const finalUserId = user ? user.id : `guest-${Date.now()}`;
      const finalGuestName = guestName || (user ? user.name : 'Kumbh Pilgrim');
      const finalGuestEmail = guestEmail || (user ? user.email : 'guest@kumbhnivas.in');
      const finalGuestPhone = guestPhone || (user ? user.phone : '+91 98000 00000');

      const newBooking: Booking = {
        id: `book-${Date.now()}`,
        bookingReference: ref,
        propertyId: prop.id,
        propertyTitle: prop.title,
        propertyImage: prop.images[0],
        propertyType: prop.propertyType,
        propertyLocation: `${prop.area}, Nashik`,
        city: 'Nashik',
        lat: prop.lat,
        lng: prop.lng,
        hostName: prop.host.name,
        hostPhone: '+91 98230 45678',
        userId: finalUserId,
        guestName: finalGuestName,
        guestEmail: finalGuestEmail,
        guestPhone: finalGuestPhone,
        checkInDate,
        checkOutDate,
        totalNights: nights,
        guestsCount: guestsCount || { adults: 2, children: 0 },
        pricing: {
          nightlyPrice: prop.pricePerNight,
          baseTotal,
          cleaningFee: cleaning,
          serviceFee: service,
          taxes,
          totalAmount
        },
        status: 'confirmed',
        paymentMethod: paymentMethod || 'upi',
        paymentStatus: 'paid',
        specialRequests,
        createdAt: new Date().toISOString()
      };

      await dbService.addBooking(newBooking);

      res.status(201).json({
        success: true,
        message: 'Your stay reservation in Nashik is confirmed!',
        booking: newBooking
      });
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message });
    }
  });

  // 8. PUT /api/bookings/:id/cancel
  app.put('/api/bookings/:id/cancel', async (req, res) => {
    try {
      const updated = await dbService.cancelBooking(req.params.id);
      if (!updated) {
        return res.status(404).json({ success: false, message: 'Booking not found' });
      }
      res.json({ success: true, message: 'Booking cancelled successfully', booking: updated });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // 9. Wishlist
  app.get('/api/wishlist', async (req, res) => {
    try {
      const user = await getAuthUser(req);
      const wishlistIds = await dbService.getWishlist(user?.id);
      const allProps = await dbService.getProperties();
      const saved = allProps.filter(p => wishlistIds.includes(p.id));
      res.json({
        success: true,
        wishlistIds,
        properties: saved
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.post('/api/wishlist/toggle', async (req, res) => {
    try {
      const { propertyId } = req.body;
      if (!propertyId) {
        return res.status(400).json({ success: false, message: 'Missing propertyId' });
      }
      const user = await getAuthUser(req);
      const result = await dbService.toggleWishlist(propertyId, user?.id);
      res.json({
        success: true,
        ...result
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // 10. Messages & Conversations
  app.get('/api/conversations', async (req, res) => {
    try {
      const user = await getAuthUser(req);
      if (!user) {
        return res.json({ success: true, conversations: [] });
      }
      const { role } = req.query;
      const conversations = await dbService.getConversations(user.id, typeof role === 'string' ? role : undefined);
      res.json({ success: true, conversations });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.post('/api/conversations/start', requireAuth, async (req, res) => {
    try {
      const authUser = (req as any).user as User;
      const { propertyId } = req.body;
      if (!propertyId) {
        return res.status(400).json({ success: false, error: 'Property ID required to start conversation.' });
      }

      const conversation = await dbService.getOrCreateConversation({
        propertyId,
        guestUser: authUser
      });

      res.status(201).json({
        success: true,
        conversation
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.get('/api/conversations/:id/messages', async (req, res) => {
    try {
      const list = await dbService.getMessages(req.params.id);
      res.json({ success: true, messages: list });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.post('/api/messages', async (req, res) => {
    try {
      const { conversationId, propertyId, text } = req.body;
      if (!text?.trim()) {
        return res.status(400).json({ success: false, message: 'Message text cannot be empty' });
      }

      const user = await getAuthUser(req);
      const senderId = user ? user.id : 'guest-visitor';
      const senderName = user ? user.name : 'Pilgrim Visitor';

      const newMsg: Message = {
        id: `msg-${Date.now()}`,
        conversationId: conversationId || '',
        senderId,
        senderName,
        senderAvatar: user?.avatar,
        senderRole: user?.role === 'host' ? 'host' : 'guest',
        text: text.trim(),
        createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isRead: true
      };

      const result = await dbService.addMessage(newMsg, propertyId, user || undefined);
      res.status(201).json({ success: true, message: result.message, conversationId: result.conversationId });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // 11. Reviews
  app.post('/api/reviews', async (req, res) => {
    try {
      const { propertyId, rating, categories, comment } = req.body;
      if (!propertyId || !comment) {
        return res.status(400).json({ success: false, message: 'Property and comment are required' });
      }

      const user = await getAuthUser(req);
      const guestId = user ? user.id : `rev_usr_${Date.now()}`;
      const guestName = user ? user.name : 'Nashik Visitor';
      const guestAvatar = user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80';

      const newReview: Review = {
        id: `rev-${Date.now()}`,
        propertyId,
        guestId,
        guestName,
        guestAvatar,
        guestLocation: 'Nashik Visitor',
        rating: Number(rating) || 5,
        categories: categories || { cleanliness: 5, location: 5, communication: 5, value: 5, sanctity: 5 },
        comment,
        createdAt: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
      };

      await dbService.addReview(newReview);
      
      // Update property rating
      const allPropReviews = await dbService.getReviews(propertyId);
      const avg = allPropReviews.reduce((sum, r) => sum + r.rating, 0) / allPropReviews.length;
      await dbService.updatePropertyRating(propertyId, Number(avg.toFixed(2)), allPropReviews.length);

      res.status(201).json({
        success: true,
        message: 'Review posted successfully',
        review: newReview,
        updatedRating: Number(avg.toFixed(2))
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // 12. Reports
  app.post('/api/reports', async (req, res) => {
    try {
      const { propertyId, reason, details, reportedByEmail } = req.body;
      const report = {
        id: `rep-${Date.now()}`,
        propertyId,
        reason,
        details,
        reportedByEmail,
        createdAt: new Date().toISOString()
      };
      await dbService.addReport(report);
      res.status(201).json({
        success: true,
        message: 'Thank you for reporting. Our Nashik trust team will inspect this listing.'
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // 13. Auth & User Profile
  app.get('/api/auth/me', async (req, res) => {
    try {
      const user = await getAuthUser(req);
      res.json({ success: true, user: user || null });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password } = req.body;
      if (!email || !email.trim()) {
        return res.status(400).json({ success: false, error: 'Email address is required', message: 'Email address is required' });
      }
      
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email.trim())) {
        return res.status(400).json({ success: false, error: 'Please enter a valid email address', message: 'Please enter a valid email address' });
      }

      if (!password) {
        return res.status(400).json({ success: false, error: 'Password is required', message: 'Password is required' });
      }

      const result = await dbService.loginUser(email, password);
      res.json({ success: true, message: 'Logged in to KumbhNivas', user: result.user, token: result.token });
    } catch (err: any) {
      res.status(401).json({ success: false, error: err.message, message: err.message });
    }
  });

  const handleSignup = async (req: express.Request, res: express.Response) => {
    try {
      const { name, email, phone, password, confirmPassword } = req.body;
      
      if (!name || !name.trim()) {
        return res.status(400).json({ success: false, error: 'Full name is required', message: 'Full name is required' });
      }

      if (!email || !email.trim()) {
        return res.status(400).json({ success: false, error: 'Email address is required', message: 'Email address is required' });
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email.trim())) {
        return res.status(400).json({ success: false, error: 'Please enter a valid email address format', message: 'Please enter a valid email address format' });
      }

      if (!phone || !phone.trim()) {
        return res.status(400).json({ success: false, error: 'Phone number is required', message: 'Phone number is required' });
      }

      const cleanPhone = phone.replace(/[^\d+]/g, '');
      const phoneDigits = phone.replace(/\D/g, '');
      if (phoneDigits.length < 8 || phoneDigits.length > 15) {
        return res.status(400).json({ 
          success: false, 
          error: 'Please enter a valid phone number (8 to 15 digits)', 
          message: 'Please enter a valid phone number (8 to 15 digits)' 
        });
      }

      if (!password) {
        return res.status(400).json({ success: false, error: 'Password is required', message: 'Password is required' });
      }

      if (password.length < 6) {
        return res.status(400).json({ 
          success: false, 
          error: 'Password must be at least 6 characters long', 
          message: 'Password must be at least 6 characters long' 
        });
      }

      if (confirmPassword !== undefined && password !== confirmPassword) {
        return res.status(400).json({ 
          success: false, 
          error: 'Password and Confirm Password do not match', 
          message: 'Password and Confirm Password do not match' 
        });
      }

      const result = await dbService.createUser({ 
        name: name.trim(), 
        email: email.trim(), 
        phone: cleanPhone || phone.trim(), 
        password 
      });

      res.status(201).json({ 
        success: true, 
        message: 'Welcome to KumbhNivas! Your pilgrim account has been created.', 
        user: result.user, 
        token: result.token 
      });
    } catch (err: any) {
      const isConflict = err.message && err.message.toLowerCase().includes('already exists');
      res.status(isConflict ? 409 : 400).json({ success: false, error: err.message, message: err.message });
    }
  };

  app.post('/api/auth/signup', handleSignup);
  app.post('/api/auth/register', handleSignup);

  app.post('/api/auth/logout', async (req, res) => {
    try {
      const authHeader = req.headers.authorization;
      const token = authHeader && authHeader.startsWith('Bearer ')
        ? authHeader.substring(7)
        : (req.headers['x-auth-token'] as string | undefined);
      if (token) {
        await dbService.logoutUser(token);
      }
      res.json({ success: true, message: 'Logged out' });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  app.put('/api/auth/profile', async (req, res) => {
    try {
      const user = await getAuthUser(req);
      if (!user) {
        return res.status(401).json({ success: false, message: 'Not authenticated' });
      }
      const { name, phone, emergencyContact } = req.body;
      const updates: any = {};
      if (name) updates.name = name;
      if (phone) updates.phone = phone;
      if (emergencyContact) updates.emergencyContact = emergencyContact;
      const updatedUser = await dbService.updateUser(user.id, updates);
      res.json({ success: true, user: updatedUser });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // 14. Host Dashboard (Approved hosts only)
  app.get('/api/host/dashboard', requireHost, async (req, res) => {
    try {
      const authUser = (req as any).user as User;

      const allProperties = await dbService.getProperties();
      const userListings = allProperties.filter(p => (p.ownerId === authUser.id || p.host?.id === authUser.id));
      
      const allBookings = await dbService.getBookings();
      const listingIds = new Set(userListings.map(l => l.id));
      const hostBookings = allBookings.filter(b => listingIds.has(b.propertyId));
      
      const totalEarnings = hostBookings
        .filter(b => b.status === 'confirmed' || b.status === 'active' || b.status === 'completed')
        .reduce((sum, b) => sum + (b.pricing?.totalAmount || b.pricing?.baseTotal || 0), 0);

      res.json({
        success: true,
        stats: {
          activeListings: userListings.length,
          totalBookings: hostBookings.length,
          totalEarnings,
          pendingRequests: 0,
          averageRating: userListings.length > 0
            ? Number((userListings.reduce((sum, p) => sum + (p.rating || 5), 0) / userListings.length).toFixed(2))
            : 5.0
        },
        listings: userListings,
        recentBookings: hostBookings
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // 15. Catalogs
  app.get('/api/amenities', (req, res) => {
    res.json({ success: true, amenities: AMENITIES_LIST });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`KumbhNivas Nashik server running on http://localhost:${PORT}`);
  });
}

startServer();
