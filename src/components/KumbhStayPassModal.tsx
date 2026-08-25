import React from 'react';
import { X, QrCode, MapPin, Calendar, Users, Phone, Download, Printer, CheckCircle, ShieldCheck } from 'lucide-react';
import { Booking } from '../types';
import { useStays } from '../context/StayContext';
import { Logo } from './Logo';

interface KumbhStayPassModalProps {
  booking: Booking | null;
  isOpen: boolean;
  onClose: () => void;
}

export const KumbhStayPassModal: React.FC<KumbhStayPassModalProps> = ({
  booking,
  isOpen,
  onClose
}) => {
  const { formatCurrency } = useStays();

  if (!isOpen || !booking) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in">
      <div className="bg-white border border-[#EFE8DE] rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[95vh]">
        
        {/* Official Header with Brand Identification */}
        <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-[#EFE8DE]">
          <div className="flex items-center gap-3">
            <Logo
              variant="monochrome"
              className="h-9 sm:h-10 w-auto object-contain"
              alt="KumbhNivas — Official Verification"
            />
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-[#78716C] hover:text-[#1F2937] hover:bg-[#FAF6F0] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sub-header Banner */}
        <div className="px-6 py-2.5 bg-[#1F2937] text-white flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#FDE68A]" />
            <span className="font-bold tracking-wide">Official Kumbh Yatri Stay Pass & Tax Invoice</span>
          </div>
          <span className="text-[10px] text-[#D1D5DB] font-mono">Nashik 2027</span>
        </div>

        {/* Pass Card */}
        <div className="p-6 overflow-y-auto space-y-4">
          
          {/* Status & ID Ribbon */}
          <div className="flex items-center justify-between p-3 bg-[#FAF6F0] rounded-2xl border border-[#EFE8DE]">
            <div>
              <span className="text-[10px] font-bold text-[#78716C] uppercase tracking-wider">Booking ID</span>
              <p className="font-mono font-bold text-base text-[#1F2937]">{booking.bookingReference}</p>
            </div>
            <div className="flex items-center gap-1 px-3 py-1 bg-[#DCFCE7] text-[#15803D] rounded-full text-xs font-bold">
              <CheckCircle className="w-3.5 h-3.5" />
              <span>Confirmed Stay</span>
            </div>
          </div>

          {/* Property Details */}
          <div className="flex gap-3 items-center">
            <img
              src={booking.propertyImage}
              alt={booking.propertyTitle}
              className="w-16 h-16 rounded-xl object-cover bg-[#F5EFE6] shrink-0"
              referrerPolicy="no-referrer"
            />
            <div>
              <h4 className="font-heading font-bold text-sm text-[#1F2937] line-clamp-1">{booking.propertyTitle}</h4>
              <p className="text-xs text-[#78716C] flex items-center gap-1 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-[#C85A17]" />
                <span>{booking.propertyLocation}</span>
              </p>
            </div>
          </div>

          {/* Key Stay Metrics Grid */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-3 bg-[#FAF6F0] rounded-xl border border-[#EFE8DE]">
              <span className="text-[10px] text-[#78716C] font-semibold uppercase">Check-In</span>
              <p className="font-bold text-[#1F2937] mt-0.5">{booking.checkInDate}</p>
              <span className="text-[10px] text-[#78716C]">From 12:00 PM</span>
            </div>
            <div className="p-3 bg-[#FAF6F0] rounded-xl border border-[#EFE8DE]">
              <span className="text-[10px] text-[#78716C] font-semibold uppercase">Check-Out</span>
              <p className="font-bold text-[#1F2937] mt-0.5">{booking.checkOutDate}</p>
              <span className="text-[10px] text-[#78716C]">By 10:00 AM</span>
            </div>
            <div className="p-3 bg-[#FAF6F0] rounded-xl border border-[#EFE8DE]">
              <span className="text-[10px] text-[#78716C] font-semibold uppercase">Primary Guest</span>
              <p className="font-bold text-[#1F2937] mt-0.5">{booking.guestName}</p>
              <span className="text-[10px] text-[#78716C]">{booking.guestPhone}</span>
            </div>
            <div className="p-3 bg-[#FAF6F0] rounded-xl border border-[#EFE8DE]">
              <span className="text-[10px] text-[#78716C] font-semibold uppercase">Total Paid</span>
              <p className="font-bold text-[#1F2937] mt-0.5">{formatCurrency(booking.pricing.totalAmount)}</p>
              <span className="text-[10px] text-[#15803D] font-medium">All Taxes Included</span>
            </div>
          </div>

          {/* QR Code & Host Access Pass */}
          <div className="p-4 border-2 border-dashed border-[#E7DFC6] rounded-2xl flex items-center justify-between gap-4 bg-[#FCFAF7]">
            <div className="space-y-1">
              <p className="text-xs font-bold text-[#1F2937]">Show at Mela Checkpost / Entry</p>
              <p className="text-[11px] text-[#78716C]">
                Host: <strong className="text-[#1F2937]">{booking.hostName}</strong>
              </p>
              <p className="text-[11px] text-[#78716C] flex items-center gap-1">
                <Phone className="w-3 h-3 text-[#C85A17]" />
                <span>{booking.hostPhone}</span>
              </p>
            </div>
            {/* SVG QR Visual */}
            <div className="w-20 h-20 bg-white p-1 rounded-xl border border-[#EFE8DE] shadow-xs shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 100 100" className="w-full h-full text-[#1F2937]">
                <rect x="5" y="5" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="6" />
                <rect x="12" y="12" width="16" height="16" fill="currentColor" />
                <rect x="65" y="5" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="6" />
                <rect x="72" y="12" width="16" height="16" fill="currentColor" />
                <rect x="5" y="65" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="6" />
                <rect x="12" y="72" width="16" height="16" fill="currentColor" />
                <rect x="42" y="10" width="8" height="20" fill="currentColor" />
                <rect x="42" y="42" width="16" height="16" fill="#C85A17" />
                <rect x="65" y="65" width="12" height="12" fill="currentColor" />
                <rect x="82" y="78" width="12" height="16" fill="currentColor" />
              </svg>
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-[#78716C]">
            <ShieldCheck className="w-4 h-4 text-[#15803D] shrink-0" />
            <span>This digital pass is verified for Nashik Simhastha Kumbh zone entry, Ramkund, and Trimbakeshwar checkpoints.</span>
          </div>

        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-[#FAF6F0] border-t border-[#F5EFE6] flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="flex-1 py-2.5 bg-white border border-[#E7DFC6] hover:bg-[#FAF3EA] text-[#1F2937] rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs"
          >
            <Printer className="w-4 h-4 text-[#78716C]" />
            <span>Print Pass</span>
          </button>

          <button
            onClick={() => {
              alert('Pass saved to your Kumbh offline wallet!');
              onClose();
            }}
            className="flex-1 py-2.5 bg-[#C85A17] hover:bg-[#B34D10] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs"
          >
            <Download className="w-4 h-4" />
            <span>Save Offline</span>
          </button>
        </div>

      </div>
    </div>
  );
};
