import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Luggage, 
  MapPin, 
  Calendar, 
  Users, 
  QrCode, 
  MessageSquare, 
  XCircle, 
  CheckCircle, 
  Clock, 
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { api } from '../services/api';
import { Booking } from '../types';
import { useStays } from '../context/StayContext';
import { useAuth } from '../context/AuthContext';
import { KumbhStayPassModal } from '../components/KumbhStayPassModal';
import { Logo } from '../components/Logo';

export const TripsPage: React.FC = () => {
  const { formatCurrency } = useStays();
  const { isAuthenticated, openAuthModal, user } = useAuth();
  const navigate = useNavigate();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [activeTab, setActiveTab] = useState<'upcoming' | 'current' | 'past'>('upcoming');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPassBooking, setSelectedPassBooking] = useState<Booking | null>(null);

  useEffect(() => {
    async function loadBookings() {
      if (!isAuthenticated) {
        setIsLoading(false);
        return;
      }
      setIsLoading(true);
      try {
        const data = await api.getBookings();
        if (data.success) {
          setBookings(data.bookings);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadBookings();
  }, [isAuthenticated, user]);

  const handleCancelBooking = async (bookingId: string) => {
    if (!window.confirm('Are you sure you want to cancel this Kumbh stay reservation? Full refund will be processed.')) return;
    try {
      const res = await api.cancelBooking(bookingId);
      if (res.success) {
        setBookings(prev =>
          prev.map(b => b.id === bookingId ? { ...b, status: 'cancelled' } : b)
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredBookings = bookings.filter((b) => {
    if (activeTab === 'upcoming') return b.status === 'confirmed';
    if (activeTab === 'current') return b.status === 'active';
    if (activeTab === 'past') return b.status === 'completed' || b.status === 'cancelled';
    return true;
  });

  if (!isAuthenticated) {
    return (
      <div id="trips-unauth-view" className="min-h-screen pb-20 lg:pb-12 bg-[#FCFAF7]">
        <div className="max-w-xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 text-center space-y-6">
          <div className="bg-white border border-[#EFE8DE] rounded-3xl p-8 sm:p-10 shadow-xs space-y-4">
            <Logo
              variant="stacked"
              className="h-20 w-auto object-contain mx-auto"
              alt="KumbhNivas Trips"
            />
            <h2 className="font-heading font-bold text-2xl text-[#1F2937]">Your Kumbh Trips</h2>
            <p className="text-xs sm:text-sm text-[#78716C] max-w-sm mx-auto leading-relaxed">
              Log in to view your confirmed stay reservations, download digital QR entry passes, and connect with your local Nashik hosts.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                id="btn-trips-login"
                onClick={() => openAuthModal('login', 'Log in to view your booked Kumbh trips and passes')}
                className="w-full sm:w-auto px-6 py-3 bg-[#C85A17] hover:bg-[#B34D10] text-white rounded-full text-xs font-bold shadow-xs transition-transform active:scale-95 cursor-pointer"
              >
                Log in to KumbhNivas
              </button>
              <Link
                to="/explore"
                className="w-full sm:w-auto px-6 py-3 bg-[#FAF6F0] hover:bg-[#F3ECE0] text-[#1F2937] border border-[#EFE8DE] rounded-full text-xs font-bold transition-colors text-center"
              >
                Browse Stays
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div id="trips-page" className="min-h-screen pb-20 lg:pb-12 bg-[#FCFAF7]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        
        {/* Header */}
        <div>
          <h1 className="font-heading font-bold text-2xl sm:text-3xl text-[#1F2937]">
            Your Kumbh Trips
          </h1>
          <p className="text-xs text-[#78716C] mt-1">
            Manage your sacred stay reservations, access digital entry passes and coordinate with your hosts.
          </p>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 border-b border-[#EFE8DE] pb-2">
          {(['upcoming', 'current', 'past'] as const).map((tab) => (
            <button
              key={tab}
              id={`tab-trips-${tab}`}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-full text-xs font-bold capitalize transition-colors ${
                activeTab === tab
                  ? 'bg-[#1F2937] text-white'
                  : 'bg-white text-[#57534E] border border-[#E7DFC6] hover:bg-[#FAF3EA]'
              }`}
            >
              {tab} ({bookings.filter(b => {
                if (tab === 'upcoming') return b.status === 'confirmed';
                if (tab === 'current') return b.status === 'active';
                if (tab === 'past') return b.status === 'completed' || b.status === 'cancelled';
                return false;
              }).length})
            </button>
          ))}
        </div>

        {/* Bookings List */}
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2].map((n) => (
              <div key={n} className="bg-white border border-[#EFE8DE] rounded-3xl p-6 animate-pulse h-44" />
            ))}
          </div>
        ) : filteredBookings.length > 0 ? (
          <div className="space-y-4">
            {filteredBookings.map((b) => (
              <div
                key={b.id}
                id={`trip-card-${b.id}`}
                className="bg-white border border-[#EFE8DE] rounded-3xl p-5 sm:p-6 shadow-xs space-y-4 hover:shadow-sm transition-shadow"
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-[#F5EFE6]">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold text-[#78716C] uppercase tracking-wider">BOOKING REF</span>
                    <span className="font-mono font-bold text-xs text-[#1F2937] bg-[#FAF6F0] px-2 py-0.5 rounded-md border border-[#EFE8DE]">
                      {b.bookingReference}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {b.status === 'confirmed' && (
                      <span className="inline-flex items-center gap-1 px-3 py-1 bg-[#DCFCE7] text-[#15803D] rounded-full text-xs font-bold">
                        <CheckCircle className="w-3.5 h-3.5" />
                        <span>Confirmed</span>
                      </span>
                    )}
                    {b.status === 'cancelled' && (
                      <span className="inline-flex items-center gap-1 px-3 py-1 bg-[#FEF2F2] text-[#DC2626] rounded-full text-xs font-bold">
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Cancelled</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Property & Stay Info */}
                <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                  <img
                    src={b.propertyImage}
                    alt={b.propertyTitle}
                    className="w-full sm:w-28 h-28 rounded-2xl object-cover bg-[#F5EFE6] shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <span className="text-[10px] font-bold text-[#C85A17] uppercase tracking-wider">{b.propertyType}</span>
                    <Link to={`/stay/${b.propertyId}`} className="block hover:text-[#C85A17]">
                      <h3 className="font-heading font-bold text-base text-[#1F2937] leading-snug line-clamp-1">
                        {b.propertyTitle}
                      </h3>
                    </Link>
                    <p className="text-xs text-[#78716C] flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#C85A17] shrink-0" />
                      <span>{b.propertyLocation}</span>
                    </p>
                    <p className="text-xs text-[#57534E] flex items-center gap-2 pt-0.5">
                      <Calendar className="w-3.5 h-3.5 text-[#78716C]" />
                      <span>{b.checkInDate} to {b.checkOutDate} • {b.totalNights} Nights</span>
                    </p>
                  </div>

                  <div className="text-left sm:text-right shrink-0 pt-2 sm:pt-0">
                    <span className="text-[10px] text-[#78716C] font-semibold">Total Amount</span>
                    <p className="text-base font-bold text-[#1F2937]">{formatCurrency(b.pricing.totalAmount)}</p>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="pt-3 border-t border-[#F5EFE6] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      id={`btn-open-pass-${b.id}`}
                      onClick={() => setSelectedPassBooking(b)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#FAF3EA] border border-[#F6D8A8] text-[#7C2D12] hover:bg-[#FBE9CE] text-xs font-bold rounded-xl transition-colors"
                    >
                      <QrCode className="w-3.5 h-3.5 text-[#C85A17]" />
                      <span>Digital Stay Pass</span>
                    </button>

                    <Link
                      to="/messages"
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-[#E7DFC6] hover:bg-[#FAF3EA] text-xs font-bold text-[#1F2937] rounded-xl transition-colors"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-[#C85A17]" />
                      <span>Message Host</span>
                    </Link>
                  </div>

                  {b.status === 'confirmed' && (
                    <button
                      onClick={() => handleCancelBooking(b.id)}
                      className="text-xs font-semibold text-[#DC2626] hover:underline px-2 py-1"
                    >
                      Cancel Reservation
                    </button>
                  )}
                </div>

              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white border border-[#EFE8DE] rounded-3xl p-8 max-w-md mx-auto space-y-3">
            <Luggage className="w-10 h-10 text-[#A8A29E] mx-auto" />
            <h3 className="font-heading font-bold text-base text-[#1F2937]">No {activeTab} trips found</h3>
            <p className="text-xs text-[#78716C]">
              When you reserve a sacred stay for Kumbh Mela, your digital pass and trip details will appear here.
            </p>
            <Link
              to="/explore"
              className="inline-block mt-2 px-5 py-2.5 bg-[#C85A17] text-white rounded-full text-xs font-bold shadow-xs"
            >
              Explore Stays
            </Link>
          </div>
        )}

      </div>

      {/* Digital Stay Pass Modal */}
      <KumbhStayPassModal
        isOpen={Boolean(selectedPassBooking)}
        booking={selectedPassBooking}
        onClose={() => setSelectedPassBooking(null)}
      />
    </div>
  );
};
