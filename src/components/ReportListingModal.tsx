import React, { useState } from 'react';
import { X, AlertTriangle, ShieldCheck, CheckCircle } from 'lucide-react';
import { api } from '../services/api';

interface ReportListingModalProps {
  isOpen: boolean;
  propertyId: string;
  propertyTitle: string;
  onClose: () => void;
}

export const ReportListingModal: React.FC<ReportListingModalProps> = ({
  isOpen,
  propertyId,
  propertyTitle,
  onClose
}) => {
  const [reason, setReason] = useState('Inaccurate location or description');
  const [details, setDetails] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await api.reportListing({ propertyId, reason, details });
      setIsSubmitted(true);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-[#EFE8DE] rounded-3xl w-full max-w-md shadow-2xl p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full text-[#78716C] hover:bg-[#FAF3EA]"
        >
          <X className="w-5 h-5" />
        </button>

        {isSubmitted ? (
          <div className="text-center py-6 space-y-3">
            <div className="w-12 h-12 rounded-full bg-[#DCFCE7] text-[#15803D] flex items-center justify-center mx-auto">
              <CheckCircle className="w-6 h-6" />
            </div>
            <h3 className="font-heading font-bold text-lg text-[#1F2937]">Report Submitted</h3>
            <p className="text-xs text-[#78716C]">
              Thank you for keeping the Kumbh pilgrimage community secure. Our safety auditor will review this listing within 2 hours.
            </p>
            <button
              onClick={onClose}
              className="mt-3 px-5 py-2 bg-[#C85A17] text-white rounded-full text-xs font-bold"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center gap-2 text-[#C85A17]">
              <AlertTriangle className="w-5 h-5" />
              <h3 className="font-heading font-bold text-base text-[#1F2937]">Report this listing</h3>
            </div>

            <p className="text-xs text-[#78716C]">
              Help us maintain trust & safety for all Kumbh pilgrims. Why are you reporting <strong className="text-[#1F2937]">{propertyTitle}</strong>?
            </p>

            <div>
              <label className="block text-xs font-bold text-[#57534E] mb-1">Reason</label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full p-2.5 bg-[#FAF6F0] border border-[#EFE8DE] rounded-xl text-xs text-[#1F2937] outline-none"
              >
                <option value="Inaccurate location or description">Inaccurate location or description</option>
                <option value="Unreasonable extra fees charged">Unreasonable extra fees or pricing mismatch</option>
                <option value="Fake or misleading host photos">Fake or misleading photos</option>
                <option value="Cleanliness or sanitation issue">Cleanliness or sanitation issue</option>
                <option value="Safety or discrimination concern">Safety or behavior concern</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#57534E] mb-1">Additional Details</label>
              <textarea
                rows={3}
                required
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Please describe specifically what was inaccurate..."
                className="w-full p-2.5 bg-[#FAF6F0] border border-[#EFE8DE] rounded-xl text-xs text-[#1F2937] outline-none resize-none"
              />
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 border border-[#E7DFC6] rounded-xl text-xs font-bold text-[#78716C] hover:bg-[#FAF3EA]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="flex-1 py-2.5 bg-[#DC2626] hover:bg-[#B91C1C] text-white rounded-xl text-xs font-bold transition-transform active:scale-98"
              >
                {isLoading ? 'Submitting...' : 'Submit Report'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
