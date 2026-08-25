import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Waves, Sparkles, MapPin, Calendar, Clock, ShieldCheck, Compass, Info, ArrowRight } from 'lucide-react';
import { useStays } from '../context/StayContext';

export const KumbhSection: React.FC = () => {
  const navigate = useNavigate();
  const { setSearchQuery } = useStays();
  const [activeTab, setActiveTab] = useState<'snan' | 'dates' | 'guidelines'>('snan');

  const handleExploreGhat = (ghatName: string) => {
    setSearchQuery(ghatName);
    navigate(`/explore?search=${encodeURIComponent(ghatName)}`);
  };

  return (
    <section id="nashik-kumbh-section" className="py-12 bg-[#FAF6F0] border-y border-[#EFE8DE]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold text-[#7C2D12] bg-[#FDF4E7] border border-[#F6D8A8]">
            <Sparkles className="w-3.5 h-3.5 text-[#C85A17]" />
            <span>Spiritual Heritage</span>
          </div>
          <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#1F2937] tracking-tight mt-2">
            Nashik Kumbh
          </h2>
          <p className="text-sm text-[#57534E] mt-1 leading-relaxed">
            Revered as the Simhastha Kumbh, the holy confluence occurs when Jupiter enters Leo (Simha rashi) along the banks of River Godavari. Discover the primary snan ghats, Shahi traditions, and practical pilgrim guidance.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 mt-6 border-b border-[#E7DFC6] pb-2 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('snan')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
              activeTab === 'snan'
                ? 'bg-[#1F2937] text-white shadow-xs'
                : 'bg-white text-[#57534E] border border-[#E7DFC6] hover:border-[#1F2937]'
            }`}
          >
            Sacred Snan Ghats
          </button>

          <button
            onClick={() => setActiveTab('dates')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
              activeTab === 'dates'
                ? 'bg-[#1F2937] text-white shadow-xs'
                : 'bg-white text-[#57534E] border border-[#E7DFC6] hover:border-[#1F2937]'
            }`}
          >
            Shahi Snan Traditions
          </button>

          <button
            onClick={() => setActiveTab('guidelines')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
              activeTab === 'guidelines'
                ? 'bg-[#1F2937] text-white shadow-xs'
                : 'bg-white text-[#57534E] border border-[#E7DFC6] hover:border-[#1F2937]'
            }`}
          >
            Pilgrim Guide & Tips
          </button>
        </div>

        {/* Tab 1: Sacred Snan Ghats */}
        {activeTab === 'snan' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6 animate-in fade-in duration-200">
            {/* Ramkund */}
            <div className="bg-white border border-[#EFE8DE] rounded-2xl p-5 shadow-xs flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#FAF3EA] text-[#C85A17] flex items-center justify-center mb-3">
                  <Waves className="w-5 h-5" />
                </div>
                <h3 className="font-heading font-bold text-base text-[#1F2937]">Ramkund (Panchavati)</h3>
                <p className="text-xs text-[#78716C] mt-0.5">Epicenter of Godavari Maha Snan</p>
                <p className="text-xs text-[#57534E] mt-2.5 leading-relaxed">
                  The primary consecrated pond where Lord Rama is said to have bathed. Millions of devotees take holy dips here during Simhastha Kumbh.
                </p>
              </div>
              <button
                onClick={() => handleExploreGhat('Ramkund')}
                className="mt-4 pt-3 border-t border-[#F5EFE6] text-xs font-bold text-[#C85A17] flex items-center justify-between hover:underline"
              >
                <span>Find stays near Ramkund</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Kushavarta Kund */}
            <div className="bg-white border border-[#EFE8DE] rounded-2xl p-5 shadow-xs flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#FAF3EA] text-[#C85A17] flex items-center justify-center mb-3">
                  <Waves className="w-5 h-5" />
                </div>
                <h3 className="font-heading font-bold text-base text-[#1F2937]">Kushavarta Kund (Trimbak)</h3>
                <p className="text-xs text-[#78716C] mt-0.5">Origin pool of holy River Godavari</p>
                <p className="text-xs text-[#57534E] mt-2.5 leading-relaxed">
                  Sacred stepped tank where the Shaivite Akhadas, Mahants, and Sadhus take their ceremonial Shahi Snan before Jyotirlinga darshan.
                </p>
              </div>
              <button
                onClick={() => handleExploreGhat('Trimbakeshwar')}
                className="mt-4 pt-3 border-t border-[#F5EFE6] text-xs font-bold text-[#C85A17] flex items-center justify-between hover:underline"
              >
                <span>Find stays near Trimbakeshwar</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Tapovan & Godavari Ghats */}
            <div className="bg-white border border-[#EFE8DE] rounded-2xl p-5 shadow-xs flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#FAF3EA] text-[#C85A17] flex items-center justify-center mb-3">
                  <Waves className="w-5 h-5" />
                </div>
                <h3 className="font-heading font-bold text-base text-[#1F2937]">Tapovan & Sangam Ghats</h3>
                <p className="text-xs text-[#78716C] mt-0.5">Confluence of Kapil and Godavari Rivers</p>
                <p className="text-xs text-[#57534E] mt-2.5 leading-relaxed">
                  Ancient meditation hermitage where sages performed penance. Features spacious bathing ghats and grand Sadhu camps.
                </p>
              </div>
              <button
                onClick={() => handleExploreGhat('Panchavati')}
                className="mt-4 pt-3 border-t border-[#F5EFE6] text-xs font-bold text-[#C85A17] flex items-center justify-between hover:underline"
              >
                <span>Find stays near Panchavati</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Tab 2: Shahi Snan Traditions */}
        {activeTab === 'dates' && (
          <div className="bg-white border border-[#EFE8DE] rounded-2xl p-6 mt-6 shadow-xs animate-in fade-in duration-200">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-4 bg-[#FAF6F0] rounded-xl border border-[#EFE8DE]">
                <span className="text-[11px] font-bold text-[#C85A17] uppercase tracking-wider">First Shahi Snan</span>
                <h4 className="font-heading font-bold text-base text-[#1F2937] mt-1">Shravan Shukla Purnima</h4>
                <p className="text-xs text-[#57534E] mt-1">Flag hoisting (Dhwajarohan) at Ramkund and Trimbakeshwar marking commencement of royal holy dips.</p>
              </div>

              <div className="p-4 bg-[#FAF6F0] rounded-xl border border-[#EFE8DE]">
                <span className="text-[11px] font-bold text-[#C85A17] uppercase tracking-wider">Main Shahi Snan</span>
                <h4 className="font-heading font-bold text-base text-[#1F2937] mt-1">Bhadrapada Amavasya</h4>
                <p className="text-xs text-[#57534E] mt-1">The most auspicious solar bathing day drawing millions of pilgrims to Ramkund for salvation rituals.</p>
              </div>

              <div className="p-4 bg-[#FAF6F0] rounded-xl border border-[#EFE8DE]">
                <span className="text-[11px] font-bold text-[#C85A17] uppercase tracking-wider">Third Shahi Snan</span>
                <h4 className="font-heading font-bold text-base text-[#1F2937] mt-1">Bhadrapada Shukla Dwadashi</h4>
                <p className="text-xs text-[#57534E] mt-1">Vaman Dwadashi royal snan concluding the central holy festival with sacred Maha Aarti.</p>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Pilgrim Guide & Tips */}
        {activeTab === 'guidelines' && (
          <div className="bg-white border border-[#EFE8DE] rounded-2xl p-6 mt-6 shadow-xs animate-in fade-in duration-200">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="flex items-start gap-3 p-3 bg-[#FAF6F0] rounded-xl border border-[#EFE8DE]">
                <Clock className="w-5 h-5 text-[#C85A17] shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-xs text-[#1F2937]">Brahma Muhurta</h4>
                  <p className="text-[11px] text-[#57534E] mt-0.5">Best snan timing between 4:00 AM & 6:00 AM for minimal crowd and highest peace.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 bg-[#FAF6F0] rounded-xl border border-[#EFE8DE]">
                <MapPin className="w-5 h-5 text-[#C85A17] shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-xs text-[#1F2937]">Pedestrian Zones</h4>
                  <p className="text-[11px] text-[#57534E] mt-0.5">Vehicles restricted near Ramkund. Stays within 1 km walking distance recommended.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 bg-[#FAF6F0] rounded-xl border border-[#EFE8DE]">
                <ShieldCheck className="w-5 h-5 text-[#C85A17] shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-xs text-[#1F2937]">Helpline 1920 / 112</h4>
                  <p className="text-[11px] text-[#57534E] mt-0.5">24/7 dedicated Nashik Kumbh emergency, lost & found, and medical assistance.</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 bg-[#FAF6F0] rounded-xl border border-[#EFE8DE]">
                <Compass className="w-5 h-5 text-[#C85A17] shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-xs text-[#1F2937]">Consecrated Water</h4>
                  <p className="text-[11px] text-[#57534E] mt-0.5">Authentic brass containers for carrying holy Godavari Jal back home available on ghats.</p>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </section>
  );
};
