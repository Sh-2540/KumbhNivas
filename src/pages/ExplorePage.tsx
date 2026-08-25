import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useStays } from '../context/StayContext';
import { PropertyCard } from '../components/PropertyCard';
import { DestinationCard } from '../components/DestinationCard';
import { InteractiveMap } from '../components/InteractiveMap';
import { SearchHeader } from '../components/SearchHeader';
import { NASHIK_DESTINATIONS, NASHIK_POINTS_OF_INTEREST } from '../data/seedData';
import { Map, List, SlidersHorizontal, ArrowUpDown, Sparkles, MapPin, Compass, Clock, RefreshCw } from 'lucide-react';
import { POICategory } from '../types';

export const ExplorePage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { 
    properties, 
    isLoading, 
    searchQuery, 
    setSearchQuery, 
    openFilterModal, 
    activeFiltersCount, 
    resetFilters
  } = useStays();

  const [activeTab, setActiveTab] = useState<'stays' | 'destinations' | 'attractions'>('stays');
  const [selectedPoiCategory, setSelectedPoiCategory] = useState<POICategory>('all');
  const [selectedDestCategory, setSelectedDestCategory] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'list' | 'split'>('list');
  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'recommended' | 'price_asc' | 'price_desc' | 'rating'>('recommended');

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam === 'destinations' || tabParam === 'attractions' || tabParam === 'stays') {
      setActiveTab(tabParam);
    }
    const destParam = searchParams.get('destination');
    if (destParam) {
      setSearchQuery(destParam);
    }
  }, [searchParams]);

  const sortedProperties = [...properties].sort((a, b) => {
    if (sortBy === 'price_asc') return a.pricePerNight - b.pricePerNight;
    if (sortBy === 'price_desc') return b.pricePerNight - a.pricePerNight;
    if (sortBy === 'rating') return b.rating - a.rating;
    return 0;
  });

  const filteredDestinations = NASHIK_DESTINATIONS.filter((dest) => {
    const matchesCategory = selectedDestCategory === 'all' || dest.category === selectedDestCategory;
    const matchesQuery = !searchQuery || 
      dest.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      dest.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dest.tagline.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesQuery;
  });

  const filteredPois = NASHIK_POINTS_OF_INTEREST.filter((poi) => {
    const matchesCategory = selectedPoiCategory === 'all' || poi.category === selectedPoiCategory;
    const matchesQuery = !searchQuery || 
      poi.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      poi.area.toLowerCase().includes(searchQuery.toLowerCase()) ||
      poi.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesQuery;
  });

  return (
    <div id="explore-page" className="min-h-screen pb-20 lg:pb-12 bg-[#FCFAF7]">
      
      {/* Top Search bar */}
      <div className="bg-white border-b border-[#EFE8DE] py-4 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <SearchHeader compact />
        </div>
      </div>

      {/* Destination Quick Filters Bar */}
      <div className="bg-[#FAF6F0] border-b border-[#EFE8DE] px-4 py-2.5">
        <div className="max-w-7xl mx-auto flex items-center gap-2 overflow-x-auto no-scrollbar">
          <span className="text-xs font-bold text-[#78716C] uppercase tracking-wider shrink-0 mr-1">
            Destinations:
          </span>
          <button
            onClick={() => setSearchQuery('')}
            className={`px-3 py-1 rounded-full text-xs font-semibold shrink-0 transition-colors ${
              !searchQuery ? 'bg-[#1F2937] text-white' : 'bg-white text-[#57534E] border border-[#E7DFC6] hover:border-[#1F2937]'
            }`}
          >
            All Nashik
          </button>
          {NASHIK_DESTINATIONS.map((dest) => (
            <button
              key={dest.id}
              onClick={() => {
                setSearchQuery(dest.name);
                setActiveTab('stays');
              }}
              className={`px-3 py-1 rounded-full text-xs font-semibold shrink-0 transition-colors ${
                searchQuery.toLowerCase() === dest.name.toLowerCase()
                  ? 'bg-[#C85A17] text-white'
                  : 'bg-white text-[#57534E] border border-[#E7DFC6] hover:border-[#1F2937]'
              }`}
            >
              {dest.name}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        
        {/* Main Tab Toggle: Stays vs Destinations vs Attractions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 mb-6 border-b border-[#EFE8DE]">
          <div className="flex items-center gap-1.5 bg-[#F3EDE4] p-1 rounded-2xl w-fit flex-wrap">
            <button
              id="tab-stays"
              onClick={() => setActiveTab('stays')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'stays' ? 'bg-white text-[#1F2937] shadow-xs' : 'text-[#78716C] hover:text-[#1F2937]'
              }`}
            >
              Places to Stay ({sortedProperties.length})
            </button>
            <button
              id="tab-destinations"
              onClick={() => setActiveTab('destinations')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'destinations' ? 'bg-white text-[#1F2937] shadow-xs' : 'text-[#78716C] hover:text-[#1F2937]'
              }`}
            >
              Nashik Destinations ({filteredDestinations.length})
            </button>
            <button
              id="tab-attractions"
              onClick={() => setActiveTab('attractions')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'attractions' ? 'bg-white text-[#1F2937] shadow-xs' : 'text-[#78716C] hover:text-[#1F2937]'
              }`}
            >
              Attractions & Ghats ({filteredPois.length})
            </button>
          </div>

          {/* Controls: Sort & Filter & View Mode */}
          <div className="flex items-center gap-2 flex-wrap">
            {activeTab === 'stays' && (
              <>
                <button
                  onClick={openFilterModal}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-white border border-[#E7DFC6] hover:border-[#1F2937] text-xs font-bold text-[#1F2937] rounded-xl shadow-2xs transition-colors"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#C85A17]" />
                  <span>Filters</span>
                  {activeFiltersCount > 0 && (
                    <span className="w-4 h-4 rounded-full bg-[#C85A17] text-white text-[10px] flex items-center justify-center font-bold">
                      {activeFiltersCount}
                    </span>
                  )}
                </button>

                <div className="relative flex items-center bg-white border border-[#E7DFC6] rounded-xl px-3 py-1.5 text-xs">
                  <ArrowUpDown className="w-3.5 h-3.5 text-[#78716C] mr-1.5" />
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="bg-transparent font-semibold text-[#1F2937] outline-none cursor-pointer pr-2"
                  >
                    <option value="recommended">Recommended</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                    <option value="rating">Top Rated</option>
                  </select>
                </div>

                {/* View Mode Switcher (Desktop) */}
                <div className="hidden lg:flex items-center bg-white border border-[#E7DFC6] rounded-xl p-1">
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors ${
                      viewMode === 'list' ? 'bg-[#1F2937] text-white' : 'text-[#78716C] hover:text-[#1F2937]'
                    }`}
                    title="Grid view"
                  >
                    <List className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setViewMode('split')}
                    className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors ${
                      viewMode === 'split' ? 'bg-[#1F2937] text-white' : 'text-[#78716C] hover:text-[#1F2937]'
                    }`}
                    title="Split Map & List view"
                  >
                    <Map className="w-4 h-4" />
                  </button>
                </div>
              </>
            )}

            {activeTab === 'destinations' && (
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {['all', 'spiritual', 'vineyard', 'nature', 'heritage', 'food'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedDestCategory(cat)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold capitalize transition-colors ${
                      selectedDestCategory === cat
                        ? 'bg-[#1F2937] text-white'
                        : 'bg-white text-[#57534E] border border-[#E7DFC6] hover:border-[#1F2937]'
                    }`}
                  >
                    {cat === 'all' ? 'All Types' : cat}
                  </button>
                ))}
              </div>
            )}

            {activeTab === 'attractions' && (
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {(['all', 'temple', 'ghat', 'vineyard', 'nature', 'attraction'] as POICategory[]).map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedPoiCategory(cat)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold capitalize transition-colors ${
                      selectedPoiCategory === cat
                        ? 'bg-[#1F2937] text-white'
                        : 'bg-white text-[#57534E] border border-[#E7DFC6] hover:border-[#1F2937]'
                    }`}
                  >
                    {cat === 'all' ? 'All Types' : cat}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Content Views */}
        {activeTab === 'stays' && (
          sortedProperties.length === 0 ? (
            <div className="bg-white border border-[#EFE8DE] rounded-3xl p-10 text-center max-w-md mx-auto space-y-3">
              <Compass className="w-10 h-10 text-[#78716C] mx-auto opacity-50" />
              <h3 className="font-heading font-bold text-lg text-[#1F2937]">No stays match your criteria</h3>
              <p className="text-xs text-[#78716C]">
                Try clearing search filters or checking other Nashik destinations.
              </p>
              <button
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 px-5 py-2 bg-[#C85A17] text-white rounded-full text-xs font-bold shadow-xs hover:bg-[#B34D10] transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reset All Filters</span>
              </button>
            </div>
          ) : viewMode === 'split' ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Stays List */}
              <div className="lg:col-span-6 space-y-4 max-h-[calc(100vh-240px)] overflow-y-auto pr-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {sortedProperties.map((prop) => (
                    <div 
                      key={prop.id}
                      onMouseEnter={() => setSelectedPropertyId(prop.id)}
                      className={selectedPropertyId === prop.id ? 'ring-2 ring-[#C85A17] rounded-2xl' : ''}
                    >
                      <PropertyCard property={prop} />
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Sticky Map */}
              <div className="hidden lg:block lg:col-span-6 sticky top-36">
                <InteractiveMap
                  properties={sortedProperties}
                  pois={NASHIK_POINTS_OF_INTEREST}
                  selectedPropertyId={selectedPropertyId}
                  onSelectProperty={(p) => setSelectedPropertyId(p ? p.id : null)}
                  heightClass="h-[calc(100vh-240px)]"
                />
              </div>
            </div>
          ) : (
            /* Standard Grid */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {sortedProperties.map((prop) => (
                <PropertyCard key={prop.id} property={prop} />
              ))}
            </div>
          )
        )}

        {/* Destinations Tab Grid */}
        {activeTab === 'destinations' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredDestinations.map((dest) => (
                <DestinationCard key={dest.id} destination={dest} />
              ))}
            </div>
          </div>
        )}

        {/* Attractions Tab Grid */}
        {activeTab === 'attractions' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredPois.map((poi) => (
              <div
                key={poi.id}
                className="bg-white border border-[#EFE8DE] rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col group"
              >
                <div className="aspect-[16/10] relative overflow-hidden bg-[#F5EFE6]">
                  <img
                    src={poi.image}
                    alt={poi.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                    loading="lazy"
                  />
                  <div className="absolute top-3 left-3">
                    <span className="px-2.5 py-1 bg-black/50 backdrop-blur-md text-white text-[10px] font-bold uppercase rounded-full tracking-wider">
                      {poi.category}
                    </span>
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-center gap-1 text-[11px] font-semibold text-[#78716C]">
                      <MapPin className="w-3 h-3 text-[#C85A17] shrink-0" />
                      <span>{poi.area}</span>
                    </div>
                    <h3 className="font-heading font-bold text-base text-[#1F2937] mt-1">
                      {poi.title}
                    </h3>
                    <p className="text-xs text-[#57534E] line-clamp-3 mt-1.5 leading-relaxed">
                      {poi.description}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-[#F5EFE6] flex items-center justify-between">
                    {poi.timings ? (
                      <div className="flex items-center gap-1 text-[10px] text-[#78716C]">
                        <Clock className="w-3 h-3" />
                        <span>{poi.timings}</span>
                      </div>
                    ) : (
                      <span className="text-[10px] text-[#78716C]">Open Daily</span>
                    )}

                    <button
                      onClick={() => {
                        setActiveTab('stays');
                        setSearchQuery(poi.title.split(' ')[0]);
                      }}
                      className="text-xs font-bold text-[#C85A17] hover:underline"
                    >
                      Find Stays
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};
