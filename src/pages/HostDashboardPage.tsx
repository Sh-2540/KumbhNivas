import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Building2, 
  PlusCircle, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  MessageSquare, 
  Calendar, 
  Sparkles, 
  ChevronRight, 
  ShieldCheck,
  ListFilter,
  ShieldAlert,
  UserCheck
} from 'lucide-react';
import { api } from '../services/api';
import { Property, Booking, Conversation, HostApplication } from '../types';
import { useStays } from '../context/StayContext';
import { useAuth } from '../context/AuthContext';
import { Logo } from '../components/Logo';
import { SafeImage } from '../components/SafeImage';
import { BecomeHostModal } from '../components/BecomeHostModal';

export const HostDashboardPage: React.FC = () => {
  const { formatCurrency } = useStays();
  const { user, isAuthenticated, openAuthModal } = useAuth();
  const navigate = useNavigate();

  const [listings, setListings] = useState<Property[]>([]);
  const [hostBookings, setHostBookings] = useState<Booking[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [hostApplication, setHostApplication] = useState<HostApplication | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isBecomeHostModalOpen, setIsBecomeHostModalOpen] = useState(false);

  const isApprovedHost = Boolean(user && (user.role === 'host' || user.role === 'admin' || user.isHost));

  useEffect(() => {
    if (!isAuthenticated) {
      setIsLoading(false);
      return;
    }

    const loadData = async () => {
      setIsLoading(true);
      try {
        if (isApprovedHost) {
          const [dashRes, convRes] = await Promise.all([
            api.getHostDashboard(),
            api.getConversations('host')
          ]);

          if (dashRes.success) {
            setListings(dashRes.listings || []);
            setHostBookings(dashRes.recentBookings || []);
          }
          if (convRes.success) {
            setConversations(convRes.conversations || []);
          }
        } else {
          // Check application status for non-hosts
          const appRes = await api.getHostApplicationStatus();
          if (appRes.success && appRes.application) {
            setHostApplication(appRes.application);
          }
        }
      } catch (err) {
        console.error('Failed to load host dashboard data', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [isAuthenticated, isApprovedHost]);

  if (!isAuthenticated) {
    return (
      <div id="host-unauth-screen" className="min-h-screen pb-20 bg-[#FCFAF7] flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white border border-[#EFE8DE] rounded-3xl p-8 text-center shadow-xs space-y-5">
          <Logo
            variant="stacked"
            className="h-20 w-auto object-contain mx-auto"
            alt="KumbhNivas Host Portal"
          />
          <div>
            <h2 className="font-heading font-bold text-2xl text-[#1F2937]">KumbhNivas Host Area</h2>
            <p className="text-xs text-[#78716C] mt-1.5 leading-relaxed">
              Please sign in to manage your Nashik listings, view guest bookings, and track your verification status.
            </p>
          </div>
          <div className="pt-2 flex flex-col gap-2.5">
            <button
              id="btn-host-auth-login"
              onClick={() => openAuthModal('login', 'Log in to access your host dashboard')}
              className="w-full py-3 bg-[#C85A17] hover:bg-[#B34D10] text-white rounded-full text-xs font-bold shadow-xs transition-transform active:scale-95 cursor-pointer"
            >
              Sign In to Host Portal
            </button>
            <button
              id="btn-host-auth-register"
              onClick={() => openAuthModal('signup', 'Sign up as a host to list your property')}
              className="w-full py-3 bg-[#FAF6F0] hover:bg-[#F3ECE0] text-[#1F2937] border border-[#EFE8DE] rounded-full text-xs font-bold transition-colors cursor-pointer"
            >
              Create Host Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Requirement 7: Only approved hosts can access the Host Dashboard and create property listings
  if (!isApprovedHost) {
    const isPending = hostApplication?.status === 'pending';
    const isRejected = hostApplication?.status === 'rejected';

    return (
      <div id="host-unapproved-screen" className="min-h-screen pb-20 bg-[#FCFAF7] flex items-center justify-center px-4">
        <div className="max-w-lg w-full bg-white border border-[#EFE8DE] rounded-3xl p-8 text-center shadow-xs space-y-6">
          <div className={`w-16 h-16 rounded-3xl flex items-center justify-center mx-auto border ${
            isPending 
              ? 'bg-amber-50 text-amber-600 border-amber-200' 
              : isRejected 
              ? 'bg-red-50 text-red-600 border-red-200' 
              : 'bg-[#FAF3EA] text-[#C85A17] border-[#F6D8A8]'
          }`}>
            {isPending ? (
              <Clock className="w-8 h-8" />
            ) : isRejected ? (
              <ShieldAlert className="w-8 h-8" />
            ) : (
              <Building2 className="w-8 h-8" />
            )}
          </div>

          <div className="space-y-2">
            <h2 className="font-heading font-bold text-2xl text-[#1F2937]">
              {isPending 
                ? 'Host Application Under Review' 
                : isRejected 
                ? 'Host Application Needs Attention' 
                : 'Host Approval Required'}
            </h2>
            <p className="text-xs text-[#78716C] leading-relaxed">
              {isPending
                ? 'Thank you for applying to become a KumbhNivas host! Our Nashik trust administration team is currently reviewing your application. Once approved, you will gain immediate access to list properties and manage guests.'
                : isRejected
                ? (hostApplication?.rejectionReason ? `Reason: "${hostApplication.rejectionReason}". Please update your information to re-apply.` : 'Your previous application was not approved. You can submit a new application.')
                : 'To ensure safe, verified stays for all Kumbh Mela 2027 yatris, property owners must apply and be approved by our administration before accessing the Host Dashboard.'}
            </p>
          </div>

          {isPending && (
            <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-2xl text-left text-xs text-amber-900 space-y-1.5">
              <div className="flex justify-between font-medium">
                <span className="text-amber-700">Application Status:</span>
                <span className="font-bold">Pending Review</span>
              </div>
              <div className="flex justify-between font-medium">
                <span className="text-amber-700">Applicant:</span>
                <span>{hostApplication?.fullName || user.name}</span>
              </div>
              <div className="flex justify-between font-medium">
                <span className="text-amber-700">Submitted:</span>
                <span>{hostApplication?.createdAt ? new Date(hostApplication.createdAt).toLocaleDateString() : 'Recently'}</span>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-2.5 pt-2">
            {!isPending ? (
              <button
                id="btn-apply-host-dashboard"
                onClick={() => setIsBecomeHostModalOpen(true)}
                className="w-full py-3 bg-[#C85A17] hover:bg-[#B34D10] text-white rounded-full text-xs font-bold shadow-xs transition-transform active:scale-95 cursor-pointer"
              >
                {isRejected ? 'Re-apply to Become a Host' : 'Apply to Become a Host'}
              </button>
            ) : (
              <button
                onClick={() => navigate('/profile')}
                className="w-full py-3 bg-[#1F2937] hover:bg-black text-white rounded-full text-xs font-bold shadow-xs transition-colors cursor-pointer"
              >
                Back to My Profile
              </button>
            )}

            <button
              onClick={() => navigate('/')}
              className="w-full py-2.5 text-xs text-[#78716C] hover:text-[#1F2937] font-semibold cursor-pointer"
            >
              Return to Explore Stays
            </button>
          </div>
        </div>

        {/* Modal */}
        <BecomeHostModal
          isOpen={isBecomeHostModalOpen}
          onClose={() => setIsBecomeHostModalOpen(false)}
          initialName={user.name}
          initialEmail={user.email}
          initialPhone={user.phone}
          onApplicationSubmitted={(app) => {
            setHostApplication(app);
          }}
        />
      </div>
    );
  }

  const totalListings = listings.length;
  const activeListings = listings.filter(l => (l.listingStatus === 'active' || !l.listingStatus) && l.verificationStatus === 'verified').length;
  const pendingVerification = listings.filter(l => l.verificationStatus === 'pending' || !l.verificationStatus).length;
  const upcomingBookings = hostBookings.filter(b => b.status === 'confirmed' || b.status === 'active').length;
  const totalMessages = conversations.reduce((sum, c) => sum + (c.unreadCountHost || c.unreadCount || 0), 0);

  return (
    <div id="host-dashboard-root" className="min-h-screen pb-24 lg:pb-16 bg-[#FCFAF7]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EFE8DE] pb-6">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-heading font-bold text-2xl sm:text-3xl text-[#1F2937]">
                Host Dashboard
              </h1>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FAF3EA] text-[#C85A17] text-[11px] font-bold border border-[#F6D8A8]">
                <Sparkles className="w-3 h-3" />
                Nashik Host
              </span>
            </div>
            <p className="text-xs text-[#78716C] mt-1">
              Welcome back, {user?.name}. Here is an overview of your KumbhNivas accommodations.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              id="btn-host-view-listings"
              to="/host/listings"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white border border-[#EFE8DE] hover:bg-[#FAF6F0] text-[#1F2937] rounded-full text-xs font-bold transition-colors"
            >
              <ListFilter className="w-3.5 h-3.5" />
              <span>My Listings</span>
            </Link>
            <Link
              id="btn-host-create-listing"
              to="/host/new"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#C85A17] hover:bg-[#B34D10] text-white rounded-full text-xs font-bold shadow-xs transition-transform active:scale-95"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Add Listing</span>
            </Link>
          </div>
        </div>

        {/* 5 Minimal Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          
          <div className="bg-white border border-[#EFE8DE] rounded-2xl p-4 shadow-2xs">
            <div className="flex items-center justify-between text-[#78716C]">
              <span className="text-[11px] font-bold uppercase tracking-wider">Total Listings</span>
              <Building2 className="w-4 h-4 text-[#C85A17]" />
            </div>
            <p className="text-2xl font-bold text-[#1F2937] mt-2">{totalListings}</p>
            <span className="text-[10px] text-[#78716C]">Properties owned</span>
          </div>

          <div className="bg-white border border-[#EFE8DE] rounded-2xl p-4 shadow-2xs">
            <div className="flex items-center justify-between text-[#78716C]">
              <span className="text-[11px] font-bold uppercase tracking-wider">Active</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
            <p className="text-2xl font-bold text-[#1F2937] mt-2">{activeListings}</p>
            <span className="text-[10px] text-emerald-700 font-medium">Published & Live</span>
          </div>

          <div className="bg-white border border-[#EFE8DE] rounded-2xl p-4 shadow-2xs">
            <div className="flex items-center justify-between text-[#78716C]">
              <span className="text-[11px] font-bold uppercase tracking-wider">Pending Review</span>
              <Clock className="w-4 h-4 text-amber-600" />
            </div>
            <p className="text-2xl font-bold text-[#1F2937] mt-2">{pendingVerification}</p>
            <span className="text-[10px] text-amber-700 font-medium">Awaiting audit</span>
          </div>

          <div className="bg-white border border-[#EFE8DE] rounded-2xl p-4 shadow-2xs">
            <div className="flex items-center justify-between text-[#78716C]">
              <span className="text-[11px] font-bold uppercase tracking-wider">Upcoming Stays</span>
              <Calendar className="w-4 h-4 text-[#C85A17]" />
            </div>
            <p className="text-2xl font-bold text-[#1F2937] mt-2">{upcomingBookings}</p>
            <span className="text-[10px] text-[#78716C]">Pilgrim check-ins</span>
          </div>

          <div className="bg-white border border-[#EFE8DE] rounded-2xl p-4 shadow-2xs col-span-2 sm:col-span-1">
            <div className="flex items-center justify-between text-[#78716C]">
              <span className="text-[11px] font-bold uppercase tracking-wider">Messages</span>
              <MessageSquare className="w-4 h-4 text-blue-600" />
            </div>
            <p className="text-2xl font-bold text-[#1F2937] mt-2">{conversations.length}</p>
            <span className="text-[10px] text-[#78716C]">
              {totalMessages > 0 ? `${totalMessages} unread` : 'All answered'}
            </span>
          </div>

        </div>

        {/* Quick Nav / Sections */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Recent Listings Summary */}
          <div className="bg-white border border-[#EFE8DE] rounded-3xl p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-heading font-bold text-base text-[#1F2937]">Your Properties</h2>
              <Link
                to="/host/listings"
                className="text-xs font-bold text-[#C85A17] hover:underline flex items-center gap-1"
              >
                <span>View All ({listings.length})</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {listings.length === 0 ? (
              <div className="text-center py-8 bg-[#FAF6F0] rounded-2xl border border-[#EFE8DE] space-y-2">
                <Building2 className="w-8 h-8 text-[#78716C] mx-auto opacity-50" />
                <p className="text-xs font-bold text-[#1F2937]">No listings yet</p>
                <p className="text-[11px] text-[#78716C]">Add your first room, wada, or apartment for Kumbh pilgrims.</p>
                <Link
                  to="/host/new"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#C85A17] hover:underline pt-1"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Create Listing</span>
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-[#F5EFE6]">
                {listings.slice(0, 3).map((prop) => (
                  <div key={prop.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-[#EFE8DE]">
                        <SafeImage
                          src={prop.images[0]}
                          alt={prop.title}
                          className="w-full h-full object-cover"
                          fallbackText={prop.title}
                        />
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-bold text-xs text-[#1F2937] truncate">{prop.title}</h4>
                        <p className="text-[11px] text-[#78716C] truncate">{prop.area}, Nashik</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[10px] font-bold text-[#1F2937]">{formatCurrency(prop.pricePerNight)}/nt</span>
                          {prop.verificationStatus === 'verified' ? (
                            <span className="text-[9px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded">Verified</span>
                          ) : prop.verificationStatus === 'rejected' ? (
                            <span className="text-[9px] font-bold text-red-700 bg-red-50 px-1.5 py-0.2 rounded">Rejected</span>
                          ) : (
                            <span className="text-[9px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.2 rounded">Pending</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <Link
                      to={`/host/edit/${prop.id}`}
                      className="px-3 py-1.5 rounded-full bg-[#FAF6F0] hover:bg-[#F3ECE0] border border-[#EFE8DE] text-[11px] font-bold text-[#1F2937] shrink-0"
                    >
                      Edit
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Upcoming Bookings */}
          <div className="bg-white border border-[#EFE8DE] rounded-3xl p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-heading font-bold text-base text-[#1F2937]">Upcoming Bookings</h2>
              <span className="text-xs font-bold text-[#78716C]">Total: {hostBookings.length}</span>
            </div>

            {hostBookings.length === 0 ? (
              <div className="text-center py-8 bg-[#FAF6F0] rounded-2xl border border-[#EFE8DE] space-y-2">
                <Calendar className="w-8 h-8 text-[#78716C] mx-auto opacity-50" />
                <p className="text-xs font-bold text-[#1F2937]">No upcoming bookings</p>
                <p className="text-[11px] text-[#78716C]">Reservations will appear here as soon as pilgrims book your stay.</p>
              </div>
            ) : (
              <div className="divide-y divide-[#F5EFE6]">
                {hostBookings.slice(0, 3).map((b) => (
                  <div key={b.id} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <h4 className="font-bold text-xs text-[#1F2937]">{b.guestName}</h4>
                      <p className="text-[11px] text-[#78716C]">{b.propertyTitle}</p>
                      <p className="text-[10px] text-[#57534E] mt-0.5">
                        {b.checkInDate} to {b.checkOutDate} • {b.totalNights} nights
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold text-[#15803D]">{formatCurrency(b.pricing?.totalAmount || 0)}</span>
                      <span className="block text-[9px] uppercase tracking-wider text-[#78716C]">Confirmed</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};
