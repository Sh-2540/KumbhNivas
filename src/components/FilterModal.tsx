import React, { useState } from 'react';
import { X, Sparkles, SlidersHorizontal, Check, RefreshCw } from 'lucide-react';
import { useStays } from '../context/StayContext';
import { AMENITIES_LIST } from '../data/seedData';
import { AccommodationCategory } from '../types';

export const FilterModal: React.FC = () => {
  const { 
    isFilterModalOpen, 
    closeFilterModal, 
    filters, 
    setFilters, 
    resetFilters, 
    properties,
    formatCurrency 
  } = useStays();

  const [localFilters, setLocalFilters] = useState(filters);

  if (!isFilterModalOpen) return null;

  const handleApply = () => {
    setFilters(localFilters);
    closeFilterModal();
  };

  const handleReset = () => {
    resetFilters();
    setLocalFilters({
      minPrice: 500,
      maxPrice: 15000,
      guests: 1,
      bedrooms: 0,
      bathrooms: 0,
      amenities: [],
      minRating: 0,
      instantBookOnly: false,
      freeCancellationOnly: false
    });
  };

  const toggleAmenity = (id: string) => {
    setLocalFilters(prev => {
      const current = prev.amenities || [];
      const updated = current.includes(id) 
        ? current.filter(a => a !== id) 
        : [...current, id];
      return { ...prev, amenities: updated };
    });
  };

  return (
    <div 
      id="filter-modal-backdrop"
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150"
    >
      <div 
        id="filter-modal-panel"
        className="bg-white border border-[#EFE8DE] rounded-3xl w-full max-w-xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#F5EFE6]">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-[#C85A17]" />
            <h2 className="font-heading font-bold text-lg text-[#1F2937]">Filter Stays</h2>
          </div>
          <button
            id="btn-close-filter-modal"
            onClick={closeFilterModal}
            className="p-1.5 rounded-full text-[#78716C] hover:bg-[#FAF3EA] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter Scrollable Content */}
        <div className="p-6 space-y-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          
          {/* 1. Price Range */}
          <div>
            <h3 className="text-xs font-bold text-[#78716C] uppercase tracking-wider mb-2">Price per night (₹)</h3>
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div className="p-3 bg-[#FAF6F0] rounded-2xl border border-[#EFE8DE]">
                <label className="text-[10px] font-semibold text-[#78716C]">MIN PRICE</label>
                <p className="text-sm font-bold text-[#1F2937]">{formatCurrency(localFilters.minPrice || 500)}</p>
              </div>
              <div className="p-3 bg-[#FAF6F0] rounded-2xl border border-[#EFE8DE]">
                <label className="text-[10px] font-semibold text-[#78716C]">MAX PRICE</label>
                <p className="text-sm font-bold text-[#1F2937]">{formatCurrency(localFilters.maxPrice || 15000)}</p>
              </div>
            </div>
            <input
              id="filter-max-price-slider"
              type="range"
              min="500"
              max="15000"
              step="250"
              value={localFilters.maxPrice || 15000}
              onChange={(e) => setLocalFilters(f => ({ ...f, maxPrice: Number(e.target.value) }))}
              className="w-full accent-[#C85A17] cursor-pointer"
            />
          </div>

          <div className="border-t border-[#F5EFE6]" />

          {/* 2. Bedrooms & Bathrooms */}
          <div>
            <h3 className="text-xs font-bold text-[#78716C] uppercase tracking-wider mb-3">Rooms & Beds</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-[#1F2937]">Bedrooms</span>
                <div className="flex items-center gap-1.5">
                  {[0, 1, 2, 3].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setLocalFilters(f => ({ ...f, bedrooms: num }))}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                        (localFilters.bedrooms || 0) === num
                          ? 'bg-[#1F2937] text-white border-[#1F2937]'
                          : 'bg-white text-[#57534E] border-[#E7DFC6] hover:border-[#1F2937]'
                      }`}
                    >
                      {num === 0 ? 'Any' : `${num}+`}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-[#1F2937]">Minimum Guest Rating</span>
                <div className="flex items-center gap-1.5">
                  {[0, 4.5, 4.8].map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => setLocalFilters(f => ({ ...f, minRating: rate }))}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                        (localFilters.minRating || 0) === rate
                          ? 'bg-[#C85A17] text-white border-[#C85A17]'
                          : 'bg-white text-[#57534E] border-[#E7DFC6] hover:border-[#1F2937]'
                      }`}
                    >
                      {rate === 0 ? 'Any' : `★ ${rate}+`}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-[#F5EFE6]" />

          {/* 3. Kumbh Specific Amenities */}
          <div>
            <h3 className="text-xs font-bold text-[#78716C] uppercase tracking-wider mb-3">
              Pilgrim Comforts & Amenities
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {AMENITIES_LIST.map((amenity) => {
                const isSelected = (localFilters.amenities || []).includes(amenity.id);
                return (
                  <button
                    key={amenity.id}
                    type="button"
                    onClick={() => toggleAmenity(amenity.id)}
                    className={`flex items-start gap-2.5 p-3 rounded-2xl text-left border transition-all ${
                      isSelected
                        ? 'bg-[#FAF3EA] border-[#C85A17] text-[#1F2937]'
                        : 'bg-white border-[#E7DFC6] text-[#57534E] hover:border-[#D6D3D1]'
                    }`}
                  >
                    <div className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 ${
                      isSelected ? 'bg-[#C85A17] text-white' : 'border border-[#D6D3D1]'
                    }`}>
                      {isSelected && <Check className="w-3.5 h-3.5" />}
                    </div>
                    <div>
                      <p className="text-xs font-bold leading-tight">{amenity.name}</p>
                      {amenity.description && (
                        <p className="text-[10px] text-[#78716C] mt-0.5 line-clamp-1">{amenity.description}</p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-[#F5EFE6]" />

          {/* 4. Booking Options */}
          <div>
            <h3 className="text-xs font-bold text-[#78716C] uppercase tracking-wider mb-3">Booking Policies</h3>
            <div className="space-y-2.5">
              <label className="flex items-center justify-between p-3 rounded-2xl bg-[#FAF6F0] border border-[#EFE8DE] cursor-pointer">
                <div>
                  <p className="text-xs font-bold text-[#1F2937]">Instant Booking</p>
                  <p className="text-[11px] text-[#78716C]">Book without waiting for host pre-approval</p>
                </div>
                <input
                  type="checkbox"
                  checked={Boolean(localFilters.instantBookOnly)}
                  onChange={(e) => setLocalFilters(f => ({ ...f, instantBookOnly: e.target.checked }))}
                  className="w-4 h-4 accent-[#C85A17] rounded cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-2xl bg-[#FAF6F0] border border-[#EFE8DE] cursor-pointer">
                <div>
                  <p className="text-xs font-bold text-[#1F2937]">Free Cancellation</p>
                  <p className="text-[11px] text-[#78716C]">Full refund up to 48 hours before check-in</p>
                </div>
                <input
                  type="checkbox"
                  checked={Boolean(localFilters.freeCancellationOnly)}
                  onChange={(e) => setLocalFilters(f => ({ ...f, freeCancellationOnly: e.target.checked }))}
                  className="w-4 h-4 accent-[#C85A17] rounded cursor-pointer"
                />
              </label>
            </div>
          </div>

        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-[#F5EFE6] bg-[#FAF6F0]">
          <button
            id="btn-reset-filters"
            type="button"
            onClick={handleReset}
            className="flex items-center gap-1 text-xs font-bold text-[#78716C] hover:text-[#1F2937] underline"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Clear all</span>
          </button>

          <button
            id="btn-apply-filters"
            type="button"
            onClick={handleApply}
            className="px-5 py-2.5 bg-[#C85A17] hover:bg-[#B34D10] text-white rounded-full text-xs font-bold shadow-xs transition-transform active:scale-95"
          >
            Show Stays
          </button>
        </div>

      </div>
    </div>
  );
};
