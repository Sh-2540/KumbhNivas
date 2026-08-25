import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, MapPin, HeartHandshake, PhoneCall, Sparkles, Waves, ExternalLink } from 'lucide-react';
import { Logo } from './Logo';

export const Footer: React.FC = () => {
  return (
    <footer id="global-kumbhnivas-footer" className="bg-[#0C1826] text-white pt-14 pb-24 sm:pb-14 border-t border-[#1E293B]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Brand & Mission Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-[#1E293B]">
          
          {/* Col 1: Official Dark Brand Identity (2 Cols span on large) */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="inline-block group">
              <Logo
                variant="dark"
                className="h-[40px] sm:h-[48px] lg:h-[54px] w-auto object-contain transition-opacity group-hover:opacity-90"
                alt="KumbhNivas — Nashik Simhastha Kumbh 2027 Official Stays"
              />
            </Link>

            <p className="text-xs sm:text-sm text-[#94A3B8] leading-relaxed max-w-sm">
              The verified accommodation trust for Nashik Simhastha Kumbh 2027. Dedicated to offering safe, hospitable, and culturally rooted stays along the sacred banks of River Godavari.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1E293B] border border-[#334155] text-xs font-semibold text-[#F59E0B]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#F59E0B]" />
                <span>100% Verified Accommodations</span>
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1E293B] border border-[#334155] text-xs font-semibold text-[#38BDF8]">
                <Waves className="w-3.5 h-3.5 text-[#38BDF8]" />
                <span>Godavari Ghat Proximity</span>
              </div>
            </div>
          </div>

          {/* Col 2: Holy Ghats & Sectors */}
          <div className="space-y-3">
            <h4 className="font-heading font-bold text-sm text-white tracking-wide">
              Sacred Snan Ghats
            </h4>
            <ul className="space-y-2 text-xs text-[#94A3B8]">
              <li>
                <Link to="/explore?search=Ramkund" className="hover:text-[#F59E0B] transition-colors">
                  Ramkund (Panchavati)
                </Link>
              </li>
              <li>
                <Link to="/explore?search=Kushavarta" className="hover:text-[#F59E0B] transition-colors">
                  Kushavarta Kund (Trimbak)
                </Link>
              </li>
              <li>
                <Link to="/explore?search=Kapila" className="hover:text-[#F59E0B] transition-colors">
                  Kapila Sangam Ghat
                </Link>
              </li>
              <li>
                <Link to="/explore?search=Tapovan" className="hover:text-[#F59E0B] transition-colors">
                  Tapovan Snan Kshetra
                </Link>
              </li>
              <li>
                <Link to="/explore?search=Lakshman" className="hover:text-[#F59E0B] transition-colors">
                  Lakshman Kund & Ghats
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Nashik Stays & Experiences */}
          <div className="space-y-3">
            <h4 className="font-heading font-bold text-sm text-white tracking-wide">
              Stay Categories
            </h4>
            <ul className="space-y-2 text-xs text-[#94A3B8]">
              <li>
                <Link to="/explore" className="hover:text-[#F59E0B] transition-colors">
                  All Verified Stays
                </Link>
              </li>
              <li>
                <Link to="/explore?type=Ashram" className="hover:text-[#F59E0B] transition-colors">
                  Ashrams & Math Stays
                </Link>
              </li>
              <li>
                <Link to="/explore?type=Homestay" className="hover:text-[#F59E0B] transition-colors">
                  Nashik Family Homestays
                </Link>
              </li>
              <li>
                <Link to="/explore?type=Apartment" className="hover:text-[#F59E0B] transition-colors">
                  Entire Flats & Apartments
                </Link>
              </li>
              <li>
                <Link to="/map" className="hover:text-[#F59E0B] transition-colors">
                  Interactive Ghat Map
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Host & Pilgrim Support */}
          <div className="space-y-3">
            <h4 className="font-heading font-bold text-sm text-white tracking-wide">
              Mela Pilgrim Support
            </h4>
            <ul className="space-y-2 text-xs text-[#94A3B8]">
              <li>
                <Link to="/host" className="hover:text-[#F59E0B] transition-colors flex items-center gap-1">
                  <span>Host a Kumbh Pilgrim</span>
                  <Sparkles className="w-3 h-3 text-[#F59E0B]" />
                </Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-[#F59E0B] transition-colors">
                  Yatri Verification & ID
                </Link>
              </li>
              <li>
                <Link to="/trips" className="hover:text-[#F59E0B] transition-colors">
                  My Kumbh Stay Passes
                </Link>
              </li>
              <li className="pt-2 text-[11px] text-[#64748B]">
                <div className="flex items-center gap-1.5 text-[#F59E0B] font-semibold mb-1">
                  <PhoneCall className="w-3 h-3" />
                  <span>24x7 Mela Helpline:</span>
                </div>
                <span>1800-233-1077 (Toll-Free)</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar: Copyright & Compliance */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#64748B]">
          <div className="flex items-center gap-2">
            <span>© 2027 KumbhNivas. All rights reserved.</span>
            <span>•</span>
            <span className="text-[#94A3B8]">Simhastha Kumbh Mela Official Accommodation Network</span>
          </div>

          <div className="flex items-center gap-6">
            <span className="hover:text-[#94A3B8] transition-colors cursor-pointer">Privacy & Data Security</span>
            <span className="hover:text-[#94A3B8] transition-colors cursor-pointer">Yatri Guidelines</span>
            <span className="hover:text-[#94A3B8] transition-colors cursor-pointer">Host Code of Conduct</span>
          </div>
        </div>

      </div>
    </footer>
  );
};
