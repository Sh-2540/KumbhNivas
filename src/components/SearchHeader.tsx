import React, { useState } from 'react';
import { Search, MapPin, Calendar, Users, X, Plus, Minus, ChevronDown, Sparkles, Compass } from 'lucide-react';
import { useStays } from '../context/StayContext';
import { NASHIK_DESTINATIONS } from '../data/seedData';

interface SearchHeaderProps {
  onSearchSubmit?: () => void;
  compact?: boolean;
}

export const SearchHeader: React.FC<SearchHeaderProps> = ({ onSearchSubmit, compact = false }) => {
  const { 
    searchQuery, 
    setSearchQuery, 
    checkInDate, 
    setCheckInDate, 
    checkOutDate, 
    setCheckOutDate, 
    guestsCount, 
    setGuestsCount 
  } = useStays();

  const [guestDropdownOpen, setGuestDropdownOpen] = useState(false);
  const [destinationDropdownOpen, setDestinationDropdownOpen] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState<string>('all');

  const totalGuests = guestsCount.adults + guestsCount.children;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setGuestDropdownOpen(false);
    setDestinationDropdownOpen(false);
    if (onSearchSubmit) {
      onSearchSubmit();
    }
  };

  const handleSelectDestination = (destName: string) => {
    setSearchQuery(destName);
    setDestinationDropdownOpen(false);
  };

  const themeCategories = [
    { id: 'all', label: 'All Nashik' },
    { id: 'temple', label: 'Temples & Ghats' },
    { id: 'vineyard', label: 'Vineyards & Wineries' },
    { id: 'nature', label: 'Sahyadri & Dams' },
    { id: 'food', label: 'Misal & Food' },
  ];

  const handleThemeFilter = (themeId: string) => {
    setSelectedTheme(themeId);
    if (themeId === 'temple') setSearchQuery('Panchavati');
    else if (themeId === 'vineyard') setSearchQuery('Vineyards');
    else if (themeId === 'nature') setSearchQuery('Gangapur');
    else if (themeId === 'food') setSearchQuery('Misal');
    else setSearchQuery('');
  };

  return (
    <div id="search-container" className="w-full max-w-4xl mx-auto space-y-2.5">
      
      {/* Category Pills on Top of Search Header (Non-compact) */}
      {!compact && (
        <div className="flex items-center justify-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {themeCategories.map((theme) => (
            <button
              key={theme.id}
              type="button"
              onClick={() => handleThemeFilter(theme.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-tight transition-all shrink-0 ${
                selectedTheme === theme.id
                  ? 'bg-[#1F2937] text-white shadow-xs'
                  : 'bg-white/80 text-[#57534E] hover:bg-white hover:text-[#1F2937] border border-[#E7E1D8]'
              }`}
            >
              {theme.label}
            </button>
          ))}
        </div>
      )}

      {/* Main Search Bar Form */}
      <form
        onSubmit={handleSearch}
        className="bg-white border border-[#E7E1D8] rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.05)] p-2 sm:p-2.5 transition-all"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-1.5 items-center">
          
          {/* 1. DESTINATION SELECTOR */}
          <div className="relative md:col-span-5 px-3.5 py-2 rounded-xl hover:bg-[#FAF9F6] transition-colors border border-transparent hover:border-[#E7E1D8]">
            <label className="block text-[10px] font-bold tracking-wider text-[#78716C] uppercase">
              Destination in Nashik
            </label>
            <div className="flex items-center gap-2 mt-0.5">
              <MapPin className="w-4 h-4 text-[#B85014] shrink-0" />
              <input
                id="search-input-destination"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setDestinationDropdownOpen(true)}
                placeholder="Panchavati, Trimbak, Gangapur, Vineyards..."
                className="w-full bg-transparent text-sm font-semibold text-[#1F2937] placeholder-[#A8A29E] outline-none truncate"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="p-1 text-[#A8A29E] hover:text-[#57534E]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Quick Destination Suggestion Dropdown */}
            {destinationDropdownOpen && (
              <div 
                id="search-destination-suggestions"
                className="absolute left-0 top-full mt-2 w-full sm:w-96 bg-white border border-[#E7E1D8] rounded-2xl shadow-xl p-3 z-50 animate-in fade-in slide-in-from-top-2"
              >
                <div className="flex items-center justify-between pb-2 border-b border-[#F4EFEA] mb-2">
                  <span className="text-xs font-bold text-[#78716C] uppercase tracking-wider">Nashik Regions</span>
                  <button
                    type="button"
                    onClick={() => setDestinationDropdownOpen(false)}
                    className="text-xs text-[#A8A29E] hover:text-[#44403C]"
                  >
                    Close
                  </button>
                </div>
                <div className="space-y-1 max-h-72 overflow-y-auto">
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setDestinationDropdownOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-xl text-xs hover:bg-[#FAF5F0] flex items-center justify-between group"
                  >
                    <span className="font-semibold text-[#1F2937] group-hover:text-[#B85014]">All Nashik Regions</span>
                    <span className="text-[11px] text-[#78716C]">Show all verified stays</span>
                  </button>

                  {NASHIK_DESTINATIONS.map((dest) => (
                    <button
                      key={dest.id}
                      type="button"
                      onClick={() => handleSelectDestination(dest.name)}
                      className="w-full text-left px-3 py-2 rounded-xl text-xs hover:bg-[#FAF5F0] transition-colors group flex items-start justify-between gap-2"
                    >
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-semibold text-[#1F2937] group-hover:text-[#B85014]">{dest.name}</span>
                          {dest.marathiName && (
                            <span className="text-[10px] text-[#A8A29E]">({dest.marathiName})</span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#78716C] line-clamp-1 mt-0.5">{dest.tagline}</p>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 bg-[#FAF5F0] text-[#B85014] font-semibold rounded-full shrink-0 border border-[#EFE8DE]">
                        {dest.staysCount} stays
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="hidden md:block w-px h-8 bg-[#E7E1D8] my-auto" />

          {/* 2. DATES (Check-in & Check-out) */}
          <div className="md:col-span-4 px-3.5 py-2 rounded-xl hover:bg-[#FAF9F6] transition-colors border border-transparent hover:border-[#E7E1D8]">
            <label className="block text-[10px] font-bold tracking-wider text-[#78716C] uppercase">
              Stay Duration
            </label>
            <div className="flex items-center gap-2 mt-0.5 text-xs font-semibold text-[#1F2937]">
              <Calendar className="w-4 h-4 text-[#B85014] shrink-0" />
              <input
                id="search-input-checkin"
                type="date"
                value={checkInDate}
                onChange={(e) => setCheckInDate(e.target.value)}
                className="bg-transparent text-xs font-medium text-[#1F2937] outline-none cursor-pointer"
              />
              <span className="text-[#A8A29E] font-normal">→</span>
              <input
                id="search-input-checkout"
                type="date"
                value={checkOutDate}
                onChange={(e) => setCheckOutDate(e.target.value)}
                className="bg-transparent text-xs font-medium text-[#1F2937] outline-none cursor-pointer"
              />
            </div>
          </div>

          <div className="hidden md:block w-px h-8 bg-[#E7E1D8] my-auto" />

          {/* 3. GUESTS & SEARCH BUTTON */}
          <div className="relative md:col-span-3 flex items-center justify-between px-3 py-1 rounded-xl hover:bg-[#FAF9F6] transition-colors border border-transparent hover:border-[#E7E1D8]">
            <div 
              onClick={() => setGuestDropdownOpen(prev => !prev)}
              className="cursor-pointer flex-1"
            >
              <label className="block text-[10px] font-bold tracking-wider text-[#78716C] uppercase cursor-pointer">
                Guests
              </label>
              <div className="flex items-center gap-1 mt-0.5 text-xs font-semibold text-[#1F2937]">
                <Users className="w-3.5 h-3.5 text-[#B85014]" />
                <span>{totalGuests} {totalGuests === 1 ? 'Guest' : 'Guests'}</span>
                <ChevronDown className="w-3 h-3 text-[#A8A29E]" />
              </div>
            </div>

            {/* Guest Selector Dropdown */}
            {guestDropdownOpen && (
              <div 
                id="search-guests-dropdown"
                className="absolute right-0 top-full mt-2 w-64 bg-white border border-[#E7E1D8] rounded-2xl shadow-xl p-4 z-50 animate-in fade-in"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-[#1F2937]">Adults</p>
                      <p className="text-[11px] text-[#78716C]">Ages 13 or above</p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        disabled={guestsCount.adults <= 1}
                        onClick={() => setGuestsCount(g => ({ ...g, adults: Math.max(1, g.adults - 1) }))}
                        className="w-7 h-7 rounded-full border border-[#D6D3D1] flex items-center justify-center text-xs disabled:opacity-40 hover:border-[#1F2937]"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-bold w-4 text-center">{guestsCount.adults}</span>
                      <button
                        type="button"
                        onClick={() => setGuestsCount(g => ({ ...g, adults: g.adults + 1 }))}
                        className="w-7 h-7 rounded-full border border-[#D6D3D1] flex items-center justify-center text-xs hover:border-[#1F2937]"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#F4EFEA]">
                    <div>
                      <p className="text-xs font-bold text-[#1F2937]">Children</p>
                      <p className="text-[11px] text-[#78716C]">Ages 2–12</p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        disabled={guestsCount.children <= 0}
                        onClick={() => setGuestsCount(g => ({ ...g, children: Math.max(0, g.children - 1) }))}
                        className="w-7 h-7 rounded-full border border-[#D6D3D1] flex items-center justify-center text-xs disabled:opacity-40 hover:border-[#1F2937]"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-bold w-4 text-center">{guestsCount.children}</span>
                      <button
                        type="button"
                        onClick={() => setGuestsCount(g => ({ ...g, children: g.children + 1 }))}
                        className="w-7 h-7 rounded-full border border-[#D6D3D1] flex items-center justify-center text-xs hover:border-[#1F2937]"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setGuestDropdownOpen(false)}
                    className="w-full mt-2 py-1.5 bg-[#FAF5F0] text-[#B85014] rounded-xl text-xs font-bold hover:bg-[#F3ECE4]"
                  >
                    Done
                  </button>
                </div>
              </div>
            )}

            {/* Search Action Button */}
            <button
              id="btn-search-submit"
              type="submit"
              className="ml-2 w-10 h-10 rounded-xl bg-[#B85014] hover:bg-[#963E0B] text-white flex items-center justify-center shadow-xs shrink-0 transition-transform active:scale-95"
              aria-label="Search stays in Nashik"
            >
              <Search className="w-4 h-4" />
            </button>
          </div>

        </div>
      </form>
    </div>
  );
};
