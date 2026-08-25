import React from 'react';
import { 
  Sparkles, 
  Home, 
  Bed, 
  Building2, 
  Landmark, 
  Hotel, 
  Tent, 
  Flame, 
  SlidersHorizontal 
} from 'lucide-react';
import { useStays } from '../context/StayContext';
import { AccommodationCategory } from '../types';

interface CategoryItem {
  id: AccommodationCategory;
  label: string;
  icon: React.ElementType;
}

const CATEGORIES: CategoryItem[] = [
  { id: 'all', label: 'All Stays', icon: Sparkles },
  { id: 'homes', label: 'Homes', icon: Home },
  { id: 'rooms', label: 'Rooms', icon: Bed },
  { id: 'apartments', label: 'Apartments', icon: Building2 },
  { id: 'guest-houses', label: 'Guest Houses', icon: Landmark },
  { id: 'hotels', label: 'Hotels', icon: Hotel },
  { id: 'tents-ashrams', label: 'Tents & Ashrams', icon: Tent },
  { id: 'unique-stays', label: 'Unique Stays', icon: Flame },
];

export const CategoryBar: React.FC = () => {
  const { selectedCategory, setSelectedCategory, openFilterModal, activeFiltersCount } = useStays();

  return (
    <div id="category-bar-wrapper" className="w-full bg-[#FCFAF7] border-b border-[#EFE8DE] sticky top-18 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
        
        {/* Categories Horizontal Scroll */}
        <div className="flex items-center gap-2 sm:gap-4 overflow-x-auto no-scrollbar py-1 flex-1">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.id;

            return (
              <button
                key={cat.id}
                id={`category-pill-${cat.id}`}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all shrink-0 ${
                  isSelected
                    ? 'bg-[#1F2937] text-white shadow-xs'
                    : 'bg-white text-[#57534E] border border-[#E7DFC6] hover:border-[#1F2937] hover:text-[#1F2937]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-[#FDE68A]' : 'text-[#78716C]'}`} />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Filters Trigger Button */}
        <button
          id="btn-open-filters"
          onClick={openFilterModal}
          className="flex items-center gap-2 px-3.5 py-2 bg-white border border-[#E7DFC6] rounded-full text-xs font-semibold text-[#1F2937] hover:border-[#1F2937] shadow-xs shrink-0 transition-all active:scale-98"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-[#C85A17]" />
          <span>Filters</span>
          {activeFiltersCount > 0 && (
            <span className="w-4 h-4 rounded-full bg-[#C85A17] text-white text-[10px] font-bold flex items-center justify-center">
              {activeFiltersCount}
            </span>
          )}
        </button>

      </div>
    </div>
  );
};
