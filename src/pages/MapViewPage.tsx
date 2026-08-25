import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStays } from '../context/StayContext';
import { InteractiveMap } from '../components/InteractiveMap';
import { List, MapPin, Sparkles, Filter } from 'lucide-react';
import { NASHIK_DESTINATIONS, NASHIK_POINTS_OF_INTEREST } from '../data/seedData';
import { POICategory } from '../types';

export const MapViewPage: React.FC = () => {
  const { properties, searchQuery, setSearchQuery } = useStays();
  const navigate = useNavigate();
  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(null);
  const [activePoiCategory, setActivePoiCategory] = useState<POICategory>('all');

  const handleSelectDestination = (destName: string) => {
    setSearchQuery(destName);
  };

  return (
    <div id="map-view-page" className="min-h-screen flex flex-col pb-20 lg:pb-0 bg-[#FCFAF7]">
      
      {/* Top Controls Bar */}
      <div className="bg-white border-b border-[#EFE8DE] px-4 py-3 sticky top-16 z-20">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          
          {/* Quick Destination Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar w-full sm:w-auto pb-1 sm:pb-0">
            <button
              onClick={() => setSearchQuery('')}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold shrink-0 transition-colors ${
                !searchQuery ? 'bg-[#1F2937] text-white' : 'bg-[#FAF6F0] text-[#57534E] hover:bg-[#EFE8DE]'
              }`}
            >
              All Nashik
            </button>
            {NASHIK_DESTINATIONS.map((dest) => (
              <button
                key={dest.id}
                onClick={() => handleSelectDestination(dest.name)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold shrink-0 transition-colors ${
                  searchQuery === dest.name ? 'bg-[#C85A17] text-white' : 'bg-[#FAF6F0] text-[#57534E] hover:bg-[#EFE8DE]'
                }`}
              >
                {dest.name}
              </button>
            ))}
          </div>

          {/* Switch to List View button */}
          <button
            id="btn-switch-to-list"
            onClick={() => navigate('/explore')}
            className="flex items-center gap-1.5 px-4 py-1.5 bg-[#FAF3EA] border border-[#F6D8A8] text-[#7C2D12] rounded-full text-xs font-bold hover:bg-[#FBE9CE] transition-colors shrink-0"
          >
            <List className="w-3.5 h-3.5" />
            <span>Switch to List View</span>
          </button>

        </div>
      </div>

      {/* Main Map Container */}
      <div className="flex-1 p-2 sm:p-4 max-w-7xl mx-auto w-full">
        <InteractiveMap
          properties={properties}
          pois={NASHIK_POINTS_OF_INTEREST}
          selectedPropertyId={selectedPropertyId}
          onSelectProperty={(p) => setSelectedPropertyId(p ? p.id : null)}
          heightClass="h-[calc(100vh-170px)]"
          activePoiCategory={activePoiCategory}
          onPoiCategoryChange={(cat) => setActivePoiCategory(cat)}
        />
      </div>

    </div>
  );
};
