import React, { useState } from 'react';
import { 
  Building2, 
  X, 
  CheckCircle2, 
  AlertCircle, 
  ShieldCheck, 
  Upload, 
  MapPin, 
  Mail, 
  Phone, 
  User, 
  FileText,
  Clock,
  Sparkles
} from 'lucide-react';
import { api } from '../services/api';
import { HostApplication } from '../types';

interface BecomeHostModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialName?: string;
  initialEmail?: string;
  initialPhone?: string;
  onApplicationSubmitted?: (app: HostApplication) => void;
}

export const BecomeHostModal: React.FC<BecomeHostModalProps> = ({
  isOpen,
  onClose,
  initialName = '',
  initialEmail = '',
  initialPhone = '',
  onApplicationSubmitted
}) => {
  const [fullName, setFullName] = useState(initialName);
  const [email, setEmail] = useState(initialEmail);
  const [phone, setPhone] = useState(initialPhone);
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Nashik');
  const [state, setState] = useState('Maharashtra');
  const [governmentId, setGovernmentId] = useState('');
  const [idFileName, setIdFileName] = useState<string | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successApp, setSuccessApp] = useState<HostApplication | null>(null);

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIdFileName(file.name);
      // Store filename or reference in governmentId field
      if (!governmentId) {
        setGovernmentId(`Doc: ${file.name}`);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!fullName.trim()) {
      setErrorMessage('Please enter your full name.');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }
    if (!phone.trim() || phone.replace(/\D/g, '').length < 8) {
      setErrorMessage('Please enter a valid contact phone number.');
      return;
    }
    if (!address.trim()) {
      setErrorMessage('Please enter your physical address in Nashik or surrounding areas.');
      return;
    }
    if (!city.trim()) {
      setErrorMessage('Please specify your city.');
      return;
    }
    if (!state.trim()) {
      setErrorMessage('Please specify your state.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await api.applyForHost({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        address: address.trim(),
        city: city.trim(),
        state: state.trim(),
        governmentId: governmentId.trim() || (idFileName ? `Uploaded: ${idFileName}` : undefined)
      });

      if (res.success && res.application) {
        setSuccessApp(res.application);
        if (onApplicationSubmitted) {
          onApplicationSubmitted(res.application);
        }
      } else {
        setErrorMessage(res.error || res.message || 'Failed to submit application. Please try again.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'A network error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div 
      id="become-host-modal-overlay" 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div 
        id="become-host-modal-card" 
        className="bg-white border border-[#EFE8DE] rounded-3xl w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-2xl relative"
      >
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-[#F5EFE6] px-6 py-4 flex items-center justify-between z-10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-[#FAF3EA] text-[#C85A17] flex items-center justify-center border border-[#F6D8A8]">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-heading font-bold text-lg text-[#1F2937] leading-tight">Become a Kumbh Host</h2>
              <p className="text-xs text-[#78716C]">Join our verified Nashik host community for Kumbh Mela 2027</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-[#78716C] hover:text-[#1F2937] rounded-full hover:bg-[#FAF6F0] transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {successApp ? (
            <div className="text-center py-6 space-y-4">
              <div className="w-16 h-16 rounded-full bg-[#DCFCE7] text-[#15803D] flex items-center justify-center mx-auto shadow-xs animate-in zoom-in-95 duration-200">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="font-heading font-bold text-xl text-[#1F2937]">Application Submitted!</h3>
                <p className="text-xs text-[#57534E] max-w-md mx-auto leading-relaxed">
                  Thank you, <span className="font-bold text-[#1F2937]">{successApp.fullName}</span>. Your application to become a verified KumbhNivas host has been recorded with status:
                </p>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 border border-amber-200 text-amber-800 rounded-full text-xs font-bold mt-2">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Status: Pending Review</span>
                </div>
              </div>

              <div className="p-4 bg-[#FAF6F0] border border-[#EFE8DE] rounded-2xl text-left text-xs text-[#57534E] space-y-2 mt-4">
                <div className="flex justify-between border-b border-[#EADBC8] pb-1.5">
                  <span className="text-[#78716C]">Application ID:</span>
                  <span className="font-mono font-bold text-[#1F2937]">{successApp.id}</span>
                </div>
                <div className="flex justify-between border-b border-[#EADBC8] pb-1.5">
                  <span className="text-[#78716C]">Location:</span>
                  <span className="font-semibold text-[#1F2937]">{successApp.city}, {successApp.state}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#78716C]">Contact:</span>
                  <span className="font-semibold text-[#1F2937]">{successApp.phone}</span>
                </div>
              </div>

              <p className="text-[11px] text-[#78716C]">
                Our Nashik Trust & Verification Team will review your details. Once approved by an admin, your account role will automatically update to <strong>Host</strong>, allowing you to access the Host Dashboard and list properties.
              </p>

              <button
                id="btn-close-success-host-modal"
                onClick={onClose}
                className="w-full py-3 bg-[#C85A17] hover:bg-[#B34D10] text-white rounded-full text-xs font-bold shadow-xs cursor-pointer"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              {errorMessage && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-2xl flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <div className="bg-[#FAF3EA] border border-[#F6D8A8] rounded-2xl p-3.5 flex items-start gap-2.5 text-[#7C2D12]">
                <ShieldCheck className="w-5 h-5 shrink-0 text-[#C85A17] mt-0.5" />
                <p className="leading-relaxed">
                  Every host on KumbhNivas is verified to safeguard incoming yatris and ensure authentic pilgrimage hospitality.
                </p>
              </div>

              {/* Full Name */}
              <div>
                <label className="block font-bold text-[#44403C] mb-1">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#A8A29E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    placeholder="e.g. Rameshwar Narayan Joshi"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-[#FAF6F0] border border-[#EFE8DE] rounded-xl text-xs text-[#1F2937] placeholder-[#A8A29E] focus:bg-white focus:border-[#C85A17] outline-none transition-colors"
                  />
                </div>
              </div>

              {/* Email & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#44403C] mb-1">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#A8A29E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      placeholder="host@example.com"
                      className="w-full pl-10 pr-3.5 py-2.5 bg-[#FAF6F0] border border-[#EFE8DE] rounded-xl text-xs text-[#1F2937] placeholder-[#A8A29E] focus:bg-white focus:border-[#C85A17] outline-none transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-[#44403C] mb-1">
                    Phone Number <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-[#A8A29E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      placeholder="+91 98230 45678"
                      className="w-full pl-10 pr-3.5 py-2.5 bg-[#FAF6F0] border border-[#EFE8DE] rounded-xl text-xs text-[#1F2937] placeholder-[#A8A29E] focus:bg-white focus:border-[#C85A17] outline-none transition-colors"
                    />
                  </div>
                </div>
              </div>

              {/* Address */}
              <div>
                <label className="block font-bold text-[#44403C] mb-1">
                  Property / Residential Address <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-[#A8A29E] absolute left-3.5 top-3" />
                  <textarea
                    required
                    rows={2}
                    value={address}
                    onChange={e => setAddress(e.target.value)}
                    placeholder="House/Plot No., Street, Area (e.g. Near Ramkund Ghat, Panchavati)"
                    className="w-full pl-10 pr-3.5 py-2 bg-[#FAF6F0] border border-[#EFE8DE] rounded-xl text-xs text-[#1F2937] placeholder-[#A8A29E] focus:bg-white focus:border-[#C85A17] outline-none transition-colors"
                  />
                </div>
              </div>

              {/* City & State */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#44403C] mb-1">
                    City <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={e => setCity(e.target.value)}
                    placeholder="Nashik / Trimbakeshwar"
                    className="w-full px-3.5 py-2.5 bg-[#FAF6F0] border border-[#EFE8DE] rounded-xl text-xs text-[#1F2937] placeholder-[#A8A29E] focus:bg-white focus:border-[#C85A17] outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block font-bold text-[#44403C] mb-1">
                    State <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={state}
                    onChange={e => setState(e.target.value)}
                    placeholder="Maharashtra"
                    className="w-full px-3.5 py-2.5 bg-[#FAF6F0] border border-[#EFE8DE] rounded-xl text-xs text-[#1F2937] placeholder-[#A8A29E] focus:bg-white focus:border-[#C85A17] outline-none transition-colors"
                  />
                </div>
              </div>

              {/* Optional Government ID */}
              <div className="border-t border-[#F5EFE6] pt-3">
                <label className="block font-bold text-[#44403C] mb-1 flex items-center justify-between">
                  <span>Optional Government ID / Reference</span>
                  <span className="text-[#78716C] font-normal text-[11px]">Speeds up verification</span>
                </label>
                <div className="space-y-2">
                  <div className="relative">
                    <FileText className="w-4 h-4 text-[#A8A29E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={governmentId}
                      onChange={e => setGovernmentId(e.target.value)}
                      placeholder="Aadhaar / PAN / Passport Number or note"
                      className="w-full pl-10 pr-3.5 py-2.5 bg-[#FAF6F0] border border-[#EFE8DE] rounded-xl text-xs text-[#1F2937] placeholder-[#A8A29E] focus:bg-white focus:border-[#C85A17] outline-none transition-colors"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#FAF6F0] border border-[#EADBC8] hover:bg-[#F5EFE6] text-[#7C2D12] rounded-xl font-bold text-[11px] cursor-pointer transition-colors">
                      <Upload className="w-3.5 h-3.5 text-[#C85A17]" />
                      <span>{idFileName ? 'Change Document' : 'Upload ID Document'}</span>
                      <input 
                        type="file" 
                        accept="image/*,.pdf" 
                        onChange={handleFileUpload} 
                        className="hidden" 
                      />
                    </label>
                    {idFileName && (
                      <span className="text-[11px] text-[#15803D] font-medium truncate max-w-[240px]">
                        ✓ {idFileName}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Form Buttons */}
              <div className="pt-3 flex items-center gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-2.5 bg-[#FAF6F0] hover:bg-[#F3ECE0] text-[#57534E] rounded-full text-xs font-bold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  id="btn-submit-host-application"
                  className="flex-1 py-2.5 bg-[#C85A17] hover:bg-[#B34D10] text-white rounded-full text-xs font-bold shadow-xs transition-colors cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <span>Submitting Application...</span>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Submit Host Application</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
