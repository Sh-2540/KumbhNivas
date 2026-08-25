import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { 
  CheckCircle, 
  MapPin, 
  Calendar, 
  Users, 
  ShieldCheck, 
  ChevronLeft, 
  CreditCard, 
  Smartphone, 
  Building2, 
  QrCode, 
  MessageSquare,
  Download,
  Printer
} from 'lucide-react';
import { api } from '../services/api';
import { Property, Booking } from '../types';
import { useStays } from '../context/StayContext';
import { useAuth } from '../context/AuthContext';
import { KumbhStayPassModal } from '../components/KumbhStayPassModal';

export const BookingPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { checkInDate, checkOutDate, guestsCount, formatCurrency } = useStays();
  const { user, requireAuth } = useAuth();

  const [property, setProperty] = useState<Property | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);
  const [isPassModalOpen, setIsPassModalOpen] = useState(false);

  // Form Fields
  const [guestName, setGuestName] = useState(user?.name || '');
  const [guestEmail, setGuestEmail] = useState(user?.email || '');
  const [guestPhone, setGuestPhone] = useState(user?.phone || '+91 98234 56789');
  const [specialRequests, setSpecialRequests] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'netbanking' | 'pay_at_property'>('upi');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sync user info if user logs in while on this page
  useEffect(() => {
    if (user) {
      if (!guestName || guestName === 'Devendra Singhal') setGuestName(user.name);
      if (!guestEmail || guestEmail === 'devendra.singhal@example.com') setGuestEmail(user.email);
      if (user.phone && (!guestPhone || guestPhone === '+91 98234 56789')) setGuestPhone(user.phone);
    } else {
      if (!guestName) setGuestName('Aarav Sharma');
      if (!guestEmail) setGuestEmail('aarav.sharma@example.com');
    }
  }, [user]);

  useEffect(() => {
    async function loadProperty() {
      if (!id) return;
      setIsLoading(true);
      try {
        const data = await api.getProperty(id);
        if (data.success && data.property) {
          setProperty(data.property);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    loadProperty();
  }, [id]);

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center animate-pulse space-y-4">
        <div className="h-8 bg-[#EFE8DE] rounded-md w-1/3 mx-auto" />
        <div className="h-64 bg-[#EFE8DE] rounded-3xl" />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="max-w-md mx-auto text-center py-20 px-4">
        <p className="font-heading font-bold text-lg text-[#1F2937]">Stay details not found</p>
        <Link to="/explore" className="mt-4 inline-block text-xs font-bold text-[#C85A17] underline">
          Return to stays
        </Link>
      </div>
    );
  }

  // Calculate pricing breakdown
  const start = new Date(checkInDate);
  const end = new Date(checkOutDate);
  const diffTime = Math.abs(end.getTime() - start.getTime());
  const nights = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

  const baseTotal = property.pricePerNight * nights;
  const cleaningFee = property.cleaningFee || 350;
  const serviceFee = Math.round(baseTotal * property.serviceFeeRate);
  const taxes = Math.round((baseTotal + cleaningFee + serviceFee) * 0.05);
  const grandTotal = baseTotal + cleaningFee + serviceFee + taxes;

  const executeReservation = async () => {
    setIsSubmitting(true);
    try {
      const res = await api.createBooking({
        propertyId: property.id,
        guestName: guestName || user?.name || 'Pilgrim Guest',
        guestEmail: guestEmail || user?.email || 'yatri@example.com',
        guestPhone: guestPhone || user?.phone || '+91 98234 56789',
        checkInDate,
        checkOutDate,
        guestsCount,
        paymentMethod,
        specialRequests
      });

      if (res.success && res.booking) {
        setConfirmedBooking(res.booking);
        // Confetti burst
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      }
    } catch (err) {
      console.error(err);
      alert('Failed to complete booking. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmReservation = async (e: React.FormEvent) => {
    e.preventDefault();

    const isAuthed = requireAuth({
      type: 'BOOK',
      payload: { propertyId: property.id },
      onResume: () => executeReservation(),
      message: `Log in to confirm your reservation pass at "${property.title}"`
    });

    if (isAuthed) {
      await executeReservation();
    }
  };

  // Step 6: Confirmation Screen
  if (confirmedBooking) {
    return (
      <div id="booking-confirmation-screen" className="min-h-screen py-12 px-4 sm:px-6 bg-[#FCFAF7]">
        <div className="max-w-2xl mx-auto bg-white border border-[#EFE8DE] rounded-3xl p-6 sm:p-8 shadow-xl text-center space-y-6 animate-in zoom-in-95 duration-200">
          
          <div className="w-16 h-16 rounded-full bg-[#DCFCE7] text-[#15803D] flex items-center justify-center mx-auto shadow-inner">
            <CheckCircle className="w-10 h-10" />
          </div>

          <div>
            <span className="text-xs font-bold text-[#15803D] uppercase tracking-wider bg-[#DCFCE7] px-3 py-1 rounded-full">
              Reservation Confirmed
            </span>
            <h1 className="font-heading font-bold text-2xl sm:text-3xl text-[#1F2937] mt-3">
              Your stay is confirmed!
            </h1>
            <p className="text-xs text-[#78716C] mt-1">
              Booking ID: <strong className="font-mono text-[#1F2937]">{confirmedBooking.bookingReference}</strong>
            </p>
          </div>

          {/* Stay Summary Card */}
          <div className="p-4 bg-[#FAF6F0] rounded-2xl border border-[#EFE8DE] text-left space-y-3">
            <div className="flex items-center gap-3">
              <img
                src={confirmedBooking.propertyImage}
                alt={confirmedBooking.propertyTitle}
                className="w-16 h-16 rounded-xl object-cover"
                referrerPolicy="no-referrer"
              />
              <div>
                <h3 className="font-heading font-bold text-sm text-[#1F2937]">{confirmedBooking.propertyTitle}</h3>
                <p className="text-xs text-[#78716C] flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3 h-3 text-[#C85A17]" />
                  <span>{confirmedBooking.propertyLocation}</span>
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-[#EFE8DE]">
              <div>
                <span className="text-[10px] text-[#78716C] font-semibold">DATES</span>
                <p className="font-bold text-[#1F2937]">{confirmedBooking.checkInDate} to {confirmedBooking.checkOutDate}</p>
                <span className="text-[10px] text-[#78716C]">({confirmedBooking.totalNights} nights)</span>
              </div>
              <div>
                <span className="text-[10px] text-[#78716C] font-semibold">GUESTS</span>
                <p className="font-bold text-[#1F2937]">{confirmedBooking.guestName}</p>
                <span className="text-[10px] text-[#78716C]">{confirmedBooking.guestsCount.adults} Adults</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[#EFE8DE]">
              <span className="text-xs font-semibold text-[#78716C]">Total Amount Paid</span>
              <span className="text-base font-bold text-[#1F2937]">{formatCurrency(confirmedBooking.pricing.totalAmount)}</span>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              id="btn-view-stay-pass"
              onClick={() => setIsPassModalOpen(true)}
              className="w-full sm:w-auto px-6 py-3 bg-[#C85A17] hover:bg-[#B34D10] text-white rounded-full text-xs font-bold shadow-xs flex items-center justify-center gap-2"
            >
              <QrCode className="w-4 h-4" />
              <span>View Digital Stay Pass</span>
            </button>

            <Link
              to="/messages"
              className="w-full sm:w-auto px-6 py-3 bg-white border border-[#E7DFC6] hover:bg-[#FAF3EA] text-[#1F2937] rounded-full text-xs font-bold flex items-center justify-center gap-2"
            >
              <MessageSquare className="w-4 h-4 text-[#C85A17]" />
              <span>Message Host</span>
            </Link>

            <Link
              to="/trips"
              className="w-full sm:w-auto px-6 py-3 bg-[#FAF3EA] text-[#7C2D12] rounded-full text-xs font-bold hover:bg-[#F3E6D3] flex items-center justify-center"
            >
              Go to My Trips
            </Link>
          </div>

        </div>

        {/* Digital Stay Pass Modal */}
        <KumbhStayPassModal
          isOpen={isPassModalOpen}
          booking={confirmedBooking}
          onClose={() => setIsPassModalOpen(false)}
        />
      </div>
    );
  }

  // Booking Flow Steps 1-5
  return (
    <div id="booking-flow-page" className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 bg-[#FCFAF7]">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Top Back Link */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate(`/stay/${property.id}`)}
            className="p-2 rounded-full bg-white border border-[#E7DFC6] text-[#78716C] hover:text-[#1F2937]"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <h1 className="font-heading font-bold text-xl sm:text-2xl text-[#1F2937]">Confirm and Pay</h1>
        </div>

        <form onSubmit={handleConfirmReservation} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Guest Info & Payment Details */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Step 1 & 2: Trip Dates & Guests Review */}
            <div className="p-5 bg-white border border-[#EFE8DE] rounded-3xl space-y-4">
              <h2 className="font-heading font-bold text-base text-[#1F2937]">Your Trip</h2>
              
              <div className="flex items-center justify-between py-2 border-b border-[#F5EFE6] text-xs">
                <div>
                  <span className="font-bold text-[#1F2937]">Dates</span>
                  <p className="text-[#78716C] mt-0.5">{checkInDate} to {checkOutDate} ({nights} nights)</p>
                </div>
                <Link to={`/stay/${property.id}`} className="font-bold text-[#C85A17] hover:underline">
                  Edit
                </Link>
              </div>

              <div className="flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-[#1F2937]">Guests</span>
                  <p className="text-[#78716C] mt-0.5">{guestsCount.adults + guestsCount.children} guests</p>
                </div>
                <Link to={`/stay/${property.id}`} className="font-bold text-[#C85A17] hover:underline">
                  Edit
                </Link>
              </div>
            </div>

            {/* Step 4: Primary Guest Details */}
            <div className="p-5 bg-white border border-[#EFE8DE] rounded-3xl space-y-4">
              <h2 className="font-heading font-bold text-base text-[#1F2937]">Primary Guest Information</h2>
              
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-[#57534E] mb-1">Full Legal Name</label>
                  <input
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    className="w-full p-2.5 bg-[#FAF6F0] border border-[#EFE8DE] rounded-xl text-xs text-[#1F2937] outline-none font-medium"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#57534E] mb-1">Email for Stay Pass</label>
                    <input
                      type="email"
                      required
                      value={guestEmail}
                      onChange={(e) => setGuestEmail(e.target.value)}
                      className="w-full p-2.5 bg-[#FAF6F0] border border-[#EFE8DE] rounded-xl text-xs text-[#1F2937] outline-none font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#57534E] mb-1">Phone (WhatsApp updates)</label>
                    <input
                      type="tel"
                      required
                      value={guestPhone}
                      onChange={(e) => setGuestPhone(e.target.value)}
                      className="w-full p-2.5 bg-[#FAF6F0] border border-[#EFE8DE] rounded-xl text-xs text-[#1F2937] outline-none font-medium"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#57534E] mb-1">Special Pilgrim Requests / Arrival Time</label>
                  <textarea
                    rows={2}
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder="e.g. Arriving at 4 AM for Brahma Muhurta snan, ground floor room preferred..."
                    className="w-full p-2.5 bg-[#FAF6F0] border border-[#EFE8DE] rounded-xl text-xs text-[#1F2937] outline-none resize-none"
                  />
                </div>
              </div>
            </div>

            {/* Step 5: Payment Method */}
            <div className="p-5 bg-white border border-[#EFE8DE] rounded-3xl space-y-4">
              <h2 className="font-heading font-bold text-base text-[#1F2937]">Select Payment Option</h2>
              
              <div className="space-y-2.5">
                <label className={`flex items-center justify-between p-3.5 rounded-2xl border cursor-pointer transition-all ${
                  paymentMethod === 'upi' ? 'bg-[#FAF3EA] border-[#C85A17]' : 'bg-white border-[#EFE8DE]'
                }`}>
                  <div className="flex items-center gap-3">
                    <Smartphone className="w-5 h-5 text-[#C85A17]" />
                    <div>
                      <p className="text-xs font-bold text-[#1F2937]">UPI / Google Pay / PhonePe / Paytm</p>
                      <p className="text-[10px] text-[#78716C]">Instant zero-fee payment confirmation</p>
                    </div>
                  </div>
                  <input
                    type="radio"
                    name="payment"
                    value="upi"
                    checked={paymentMethod === 'upi'}
                    onChange={() => setPaymentMethod('upi')}
                    className="accent-[#C85A17]"
                  />
                </label>

                <label className={`flex items-center justify-between p-3.5 rounded-2xl border cursor-pointer transition-all ${
                  paymentMethod === 'card' ? 'bg-[#FAF3EA] border-[#C85A17]' : 'bg-white border-[#EFE8DE]'
                }`}>
                  <div className="flex items-center gap-3">
                    <CreditCard className="w-5 h-5 text-[#C85A17]" />
                    <div>
                      <p className="text-xs font-bold text-[#1F2937]">Credit / Debit Card</p>
                      <p className="text-[10px] text-[#78716C]">Visa, MasterCard, RuPay</p>
                    </div>
                  </div>
                  <input
                    type="radio"
                    name="payment"
                    value="card"
                    checked={paymentMethod === 'card'}
                    onChange={() => setPaymentMethod('card')}
                    className="accent-[#C85A17]"
                  />
                </label>

                <label className={`flex items-center justify-between p-3.5 rounded-2xl border cursor-pointer transition-all ${
                  paymentMethod === 'pay_at_property' ? 'bg-[#FAF3EA] border-[#C85A17]' : 'bg-white border-[#EFE8DE]'
                }`}>
                  <div className="flex items-center gap-3">
                    <Building2 className="w-5 h-5 text-[#C85A17]" />
                    <div>
                      <p className="text-xs font-bold text-[#1F2937]">Pay upon Arrival at Stay</p>
                      <p className="text-[10px] text-[#78716C]">Pay host directly via cash or UPI during check-in</p>
                    </div>
                  </div>
                  <input
                    type="radio"
                    name="payment"
                    value="pay_at_property"
                    checked={paymentMethod === 'pay_at_property'}
                    onChange={() => setPaymentMethod('pay_at_property')}
                    className="accent-[#C85A17]"
                  />
                </label>
              </div>
            </div>

            {/* Submit Action */}
            <button
              id="btn-confirm-booking-submit"
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 bg-[#C85A17] hover:bg-[#B34D10] text-white rounded-2xl text-sm font-bold shadow-md transition-transform active:scale-98 disabled:opacity-50"
            >
              {isSubmitting ? 'Confirming Stay...' : `Confirm & Pay ${formatCurrency(grandTotal)}`}
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#78716C]">
              <ShieldCheck className="w-4 h-4 text-[#15803D]" />
              <span>Safe 256-Bit Encrypted Kumbh Yatri Booking</span>
            </div>

          </div>

          {/* Right Column: Price Breakdown Card */}
          <div className="lg:col-span-5">
            <div className="bg-white border border-[#EFE8DE] rounded-3xl p-5 shadow-sm space-y-4 sticky top-24">
              <div className="flex gap-3 pb-4 border-b border-[#F5EFE6]">
                <img
                  src={property.images[0]}
                  alt={property.title}
                  className="w-20 h-20 rounded-2xl object-cover bg-[#F5EFE6]"
                  referrerPolicy="no-referrer"
                />
                <div>
                  <span className="text-[10px] font-bold text-[#C85A17] uppercase">{property.propertyType}</span>
                  <h3 className="font-heading font-bold text-sm text-[#1F2937] leading-snug mt-0.5">{property.title}</h3>
                  <p className="text-xs text-[#78716C] mt-0.5">{property.area}, {property.city}</p>
                </div>
              </div>

              {/* Price Breakdown */}
              <div className="space-y-2 text-xs text-[#57534E]">
                <h4 className="font-bold text-xs text-[#1F2937] uppercase tracking-wider">Price Details</h4>
                <div className="flex justify-between">
                  <span>{formatCurrency(property.pricePerNight)} × {nights} nights</span>
                  <span>{formatCurrency(baseTotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Cleaning & sanitization fee</span>
                  <span>{formatCurrency(cleaningFee)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Kumbh seva & service fee</span>
                  <span>{formatCurrency(serviceFee)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Taxes (5% GST)</span>
                  <span>{formatCurrency(taxes)}</span>
                </div>
                <div className="flex justify-between pt-3 border-t border-[#F5EFE6] text-base font-bold text-[#1F2937]">
                  <span>Total (INR)</span>
                  <span>{formatCurrency(grandTotal)}</span>
                </div>
              </div>

              <div className="p-3 bg-[#FAF6F0] rounded-xl text-[11px] text-[#78716C] leading-relaxed">
                Free cancellation up to 48 hours before your check-in date. Full refund guaranteed.
              </div>
            </div>
          </div>

        </form>

      </div>
    </div>
  );
};
