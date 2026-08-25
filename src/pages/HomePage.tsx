import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Map, ArrowRight, ShieldCheck, Sparkles, SlidersHorizontal, Compass, Flame, Droplets, Mountain, Wine, UtensilsCrossed } from 'lucide-react';
import { SearchHeader } from '../components/SearchHeader';
import { DestinationCard } from '../components/DestinationCard';
import { PropertyCard } from '../components/PropertyCard';
import { KumbhSection } from '../components/KumbhSection';
import { Logo } from '../components/Logo';
import { useStays } from '../context/StayContext';
import { NASHIK_DESTINATIONS } from '../data/seedData';

export const HomePage: React.FC = () => {
  const { properties, isLoading, openFilterModal, activeFiltersCount, setSearchQuery } = useStays();
  const navigate = useNavigate();

  const [selectedDestCategory, setSelectedDestCategory] = useState<string>('all');
  const [selectedQuickLocality, setSelectedQuickLocality] = useState<string>('All');

  // Filter destinations by category
  const filteredDestinations = useMemo(() => {
    if (selectedDestCategory === 'all') return NASHIK_DESTINATIONS;
    return NASHIK_DESTINATIONS.filter(d => d.category === selectedDestCategory);
  }, [selectedDestCategory]);

  // Filter stays by quick locality if selected
  const displayedProperties = useMemo(() => {
    if (selectedQuickLocality === 'All') return properties;
    const term = selectedQuickLocality.toLowerCase();
    return properties.filter(p => 
      p.area.toLowerCase().includes(term) || 
      p.title.toLowerCase().includes(term) ||
      p.description.toLowerCase().includes(term)
    );
  }, [properties, selectedQuickLocality]);

  const destCategories = [
    { id: 'all', label: 'All Destinations', count: NASHIK_DESTINATIONS.length },
    { id: 'spiritual', label: 'Spiritual & Ghats', count: NASHIK_DESTINATIONS.filter(d => d.category === 'spiritual').length },
    { id: 'vineyard', label: 'Wine & Vineyards', count: NASHIK_DESTINATIONS.filter(d => d.category === 'vineyard').length },
    { id: 'nature', label: 'Sahyadri & Waterfalls', count: NASHIK_DESTINATIONS.filter(d => d.category === 'nature').length },
    { id: 'heritage', label: 'Ancient Heritage', count: NASHIK_DESTINATIONS.filter(d => d.category === 'heritage').length },
    { id: 'food', label: 'Misal & Food Trail', count: NASHIK_DESTINATIONS.filter(d => d.category === 'food').length },
  ];

  const quickLocalities = [
    { label: 'All of Nashik', value: 'All' },
    { label: 'Panchavati (Ghats)', value: 'Panchavati' },
    { label: 'Trimbakeshwar', value: 'Trimbak' },
    { label: 'Gangapur (Vineyards)', value: 'Gangapur' },
    { label: 'Govind Nagar & Center', value: 'Govind' },
    { label: 'Nashik Road (Station)', value: 'Nashik Road' },
  ];

  return (
    <div id="home-page" className="min-h-screen pb-20 lg:pb-16 bg-[#FAF9F6]">
      
      {/* 1. HERO & ARCHITECTURAL SEARCH SECTION */}
      <section className="bg-gradient-to-b from-[#F5EFE6] via-[#FAF9F6] to-[#FAF9F6] pt-12 pb-14 px-4 sm:px-6 lg:px-8 border-b border-[#E7E1D8]">
        <div className="max-w-7xl mx-auto space-y-7">
          
          <div className="text-center max-w-2xl mx-auto space-y-3 flex flex-col items-center">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 border border-[#E7E1D8] text-[11px] font-bold text-[#78716C] tracking-wide uppercase shadow-2xs">
              <span className="w-1.5 h-1.5 rounded-full bg-[#B85014]" />
              The Nashik Discovery Platform
            </div>

            <div className="flex justify-center py-1">
              <Logo
                variant="primary"
                className="w-[170px] sm:w-[220px] lg:w-[280px] h-auto object-contain max-w-full"
                alt="KumbhNivas — The Nashik Discovery Platform"
              />
            </div>

            <p className="text-base sm:text-lg text-[#57534E] font-medium max-w-lg mx-auto leading-relaxed">
              Stay in Nashik. Discover more.
            </p>
          </div>

          {/* Search Bar Component */}
          <SearchHeader onSearchSubmit={() => navigate('/explore')} />

        </div>
      </section>

      {/* 2. QUICK DESTINATION LOCATOR BAR */}
      <div className="border-b border-[#E7E1D8] bg-white sticky top-18 z-30 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-bold text-[#78716C] uppercase tracking-wider shrink-0 hidden sm:flex">
            <Compass className="w-3.5 h-3.5 text-[#B85014]" />
            <span>Stay Area:</span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5 w-full">
            {quickLocalities.map((loc) => (
              <button
                key={loc.value}
                type="button"
                onClick={() => {
                  setSelectedQuickLocality(loc.value);
                  if (loc.value !== 'All') {
                    setSearchQuery(loc.value);
                  } else {
                    setSearchQuery('');
                  }
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all shrink-0 ${
                  selectedQuickLocality === loc.value
                    ? 'bg-[#1F2937] text-white shadow-xs'
                    : 'bg-[#FAF9F6] text-[#57534E] hover:bg-[#F5EFE6] border border-[#E7E1D8]'
                }`}
              >
                {loc.label}
              </button>
            ))}
          </div>

          <button
            onClick={() => navigate('/map')}
            className="hidden md:flex items-center gap-1.5 text-xs font-bold text-[#B85014] hover:text-[#963E0B] shrink-0 pl-2"
          >
            <Map className="w-3.5 h-3.5" />
            <span>Interactive Map</span>
          </button>
        </div>
      </div>

      {/* 3. EXPLORE NASHIK (Editorial Destination Grid) */}
      <section id="explore-nashik-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#B85014]">Destinations & Heritage</span>
            <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#1F2937] mt-0.5">
              Explore Nashik
            </h2>
            <p className="text-xs sm:text-sm text-[#78716C] mt-1 max-w-xl leading-relaxed">
              From the sacred banks of Godavari and ancient rock caves to lush Sahyadri hills, vineyard valleys, and iconic culinary trails.
            </p>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {destCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedDestCategory(cat.id)}
                className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                  selectedDestCategory === cat.id
                    ? 'bg-[#B85014] text-white shadow-xs font-semibold'
                    : 'bg-white text-[#57534E] hover:bg-[#F5EFE6] border border-[#E7E1D8]'
                }`}
              >
                {cat.label} ({cat.count})
              </button>
            ))}
          </div>
        </div>

        {/* Destination Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {filteredDestinations.map((dest) => (
            <DestinationCard key={dest.id} destination={dest} />
          ))}
        </div>
      </section>

      {/* 4. PLACES TO STAY IN NASHIK (Curated Stays) */}
      <section id="nashik-stays-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-4">
        <div className="flex items-end justify-between mb-6">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#B85014]">Verified Accommodations</span>
            <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#1F2937] mt-0.5">
              Places to Stay in Nashik
            </h2>
            <p className="text-xs sm:text-sm text-[#78716C] mt-1">
              Showing {displayedProperties.length} verified stays {selectedQuickLocality !== 'All' ? `near ${selectedQuickLocality}` : 'across Nashik'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={openFilterModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-[#E7E1D8] hover:border-[#1F2937] text-xs font-bold text-[#1F2937] rounded-xl shadow-2xs transition-colors"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#B85014]" />
              <span>Filters</span>
              {activeFiltersCount > 0 && (
                <span className="w-4 h-4 rounded-full bg-[#B85014] text-white text-[10px] flex items-center justify-center font-bold">
                  {activeFiltersCount}
                </span>
              )}
            </button>

            <button
              id="btn-view-map-desktop"
              onClick={() => navigate('/map')}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 bg-[#1F2937] hover:bg-black text-xs font-bold text-white rounded-xl shadow-xs transition-transform active:scale-95"
            >
              <Map className="w-3.5 h-3.5 text-[#FDE68A]" />
              <span>Map View</span>
            </button>
          </div>
        </div>

        {/* Stays Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="bg-white border border-[#E7E1D8] rounded-2xl p-3 animate-pulse space-y-3">
                <div className="aspect-[16/11] bg-[#E7E1D8] rounded-xl" />
                <div className="h-4 bg-[#E7E1D8] rounded-md w-3/4" />
                <div className="h-3 bg-[#E7E1D8] rounded-md w-1/2" />
                <div className="h-4 bg-[#E7E1D8] rounded-md w-1/3 mt-2" />
              </div>
            ))}
          </div>
        ) : displayedProperties.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {displayedProperties.map((prop) => (
              <PropertyCard key={prop.id} property={prop} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white border border-[#E7E1D8] rounded-2xl p-8 max-w-lg mx-auto">
            <p className="font-heading font-bold text-base text-[#1F2937]">No stays found for this selection</p>
            <p className="text-xs text-[#78716C] mt-1">Try switching to &quot;All of Nashik&quot; or clearing active filters.</p>
            <button
              type="button"
              onClick={() => {
                setSelectedQuickLocality('All');
                setSearchQuery('');
              }}
              className="mt-3 text-xs font-bold text-[#B85014] underline"
            >
              Reset view
            </button>
          </div>
        )}
      </section>

      {/* 5. YEAR-ROUND NASHIK EXPERIENCES (Beyond Kumbh) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16">
        <div className="bg-white border border-[#E7E1D8] rounded-2xl p-6 sm:p-8">
          <div className="text-center max-w-xl mx-auto mb-8">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#B85014]">Year-Round Travel</span>
            <h2 className="font-heading font-bold text-2xl text-[#1F2937] mt-0.5">
              Experience Nashik in Every Season
            </h2>
            <p className="text-xs text-[#78716C] mt-1">
              A vibrant destination blessed with pleasant weather, rich traditions, and diverse landscapes throughout the year.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E7E1D8] space-y-2">
              <div className="w-8 h-8 rounded-lg bg-[#FAF5F0] text-[#B85014] flex items-center justify-center">
                <Flame className="w-4 h-4" />
              </div>
              <h3 className="font-heading font-semibold text-sm text-[#1F2937]">Spiritual Heritage</h3>
              <p className="text-xs text-[#78716C] leading-relaxed">
                Experience the divine Aarti at Ramkund, sacred Jyotirlinga darshan at Trimbakeshwar, and ancient temples steeped in history.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E7E1D8] space-y-2">
              <div className="w-8 h-8 rounded-lg bg-[#FAF5F0] text-[#B85014] flex items-center justify-center">
                <Wine className="w-4 h-4" />
              </div>
              <h3 className="font-heading font-semibold text-sm text-[#1F2937]">Wine Country</h3>
              <p className="text-xs text-[#78716C] leading-relaxed">
                Tour India’s premier wine capital—taste award-winning vintages overlooking tranquil Gangapur Dam waters at Sula, York, and Soma.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E7E1D8] space-y-2">
              <div className="w-8 h-8 rounded-lg bg-[#FAF5F0] text-[#B85014] flex items-center justify-center">
                <Mountain className="w-4 h-4" />
              </div>
              <h3 className="font-heading font-semibold text-sm text-[#1F2937]">Sahyadri Treks</h3>
              <p className="text-xs text-[#78716C] leading-relaxed">
                Monsoon clouds envelope Brahmagiri, Anjaneri birthplace plateau, and the 2,000-year-old rock-carved Pandavleni Caves.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E7E1D8] space-y-2">
              <div className="w-8 h-8 rounded-lg bg-[#FAF5F0] text-[#B85014] flex items-center justify-center">
                <UtensilsCrossed className="w-4 h-4" />
              </div>
              <h3 className="font-heading font-semibold text-sm text-[#1F2937]">Culinary Culture</h3>
              <p className="text-xs text-[#78716C] leading-relaxed">
                Savor spicy woodfire Misal Pav, fresh pav, pure ghee jalebis from century-old halwais, and authentic Maharashtrian thalis.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. DEDICATED NASHIK SIMHASTHA KUMBH GUIDE */}
      <div className="mt-16">
        <KumbhSection />
      </div>

      {/* 7. FLOATING MAP ACTION BUTTON (Mobile Only) */}
      <div className="sm:hidden fixed bottom-18 left-1/2 -translate-x-1/2 z-30">
        <button
          id="btn-view-map-float-mobile"
          onClick={() => navigate('/map')}
          className="flex items-center gap-2 px-5 py-2.5 bg-[#1F2937] hover:bg-black text-white rounded-full text-xs font-bold shadow-lg transition-transform active:scale-95 border border-[#374151]"
        >
          <Map className="w-4 h-4 text-[#FDE68A]" />
          <span>Interactive Map</span>
        </button>
      </div>

    </div>
  );
};
