import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Property, AccommodationCategory, FilterOptions } from '../types';
import { api } from '../services/api';

interface StayContextType {
  properties: Property[];
  isLoading: boolean;
  selectedCity: string;
  setSelectedCity: (city: string) => void;
  selectedCategory: AccommodationCategory;
  setSelectedCategory: (cat: AccommodationCategory) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  checkInDate: string;
  setCheckInDate: (d: string) => void;
  checkOutDate: string;
  setCheckOutDate: (d: string) => void;
  guestsCount: { adults: number; children: number };
  setGuestsCount: React.Dispatch<React.SetStateAction<{ adults: number; children: number }>>;
  filters: FilterOptions;
  setFilters: React.Dispatch<React.SetStateAction<FilterOptions>>;
  activeFiltersCount: number;
  resetFilters: () => void;
  wishlistIds: string[];
  isWishlisted: (propertyId: string) => boolean;
  toggleWishlist: (propertyId: string) => Promise<void>;
  isFilterModalOpen: boolean;
  openFilterModal: () => void;
  closeFilterModal: () => void;
  refreshProperties: () => Promise<void>;
  formatCurrency: (amount: number) => string;
}

const StayContext = createContext<StayContextType | undefined>(undefined);

export const StayProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [properties, setProperties] = useState<Property[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCity, setSelectedCity] = useState<string>('All');
  const [selectedCategory, setSelectedCategory] = useState<AccommodationCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [checkInDate, setCheckInDate] = useState('2026-03-01');
  const [checkOutDate, setCheckOutDate] = useState('2026-03-04');
  const [guestsCount, setGuestsCount] = useState<{ adults: number; children: number }>({
    adults: 2,
    children: 0
  });

  const [filters, setFilters] = useState<FilterOptions>({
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

  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);

  // Calculate number of active non-default filters
  const activeFiltersCount = [
    filters.minPrice && filters.minPrice > 500 ? 1 : 0,
    filters.maxPrice && filters.maxPrice < 15000 ? 1 : 0,
    (filters.bedrooms || 0) > 0 ? 1 : 0,
    (filters.amenities?.length || 0) > 0 ? (filters.amenities?.length || 0) : 0,
    (filters.minRating || 0) > 0 ? 1 : 0,
    filters.instantBookOnly ? 1 : 0,
    filters.freeCancellationOnly ? 1 : 0
  ].reduce((a, b) => a + b, 0);

  const fetchProperties = useCallback(async () => {
    setIsLoading(true);
    try {
      const combinedFilters: FilterOptions = {
        city: selectedCity !== 'All' ? selectedCity : undefined,
        category: selectedCategory !== 'all' ? selectedCategory : undefined,
        searchQuery: searchQuery.trim() || undefined,
        minPrice: filters.minPrice,
        maxPrice: filters.maxPrice,
        guests: guestsCount.adults + guestsCount.children,
        bedrooms: filters.bedrooms || undefined,
        amenities: filters.amenities,
        minRating: filters.minRating || undefined,
        instantBookOnly: filters.instantBookOnly,
        freeCancellationOnly: filters.freeCancellationOnly
      };

      const data = await api.getProperties(combinedFilters);
      if (data.success) {
        setProperties(data.properties);
      }
    } catch (err) {
      console.error('Failed to fetch properties', err);
    } finally {
      setIsLoading(false);
    }
  }, [selectedCity, selectedCategory, searchQuery, filters, guestsCount]);

  useEffect(() => {
    fetchProperties();
  }, [fetchProperties]);

  const fetchWishlist = useCallback(async () => {
    try {
      const data = await api.getWishlist();
      if (data.success) {
        setWishlistIds(data.wishlistIds);
      }
    } catch (err) {
      console.error('Failed to load wishlist', err);
    }
  }, []);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  const isWishlisted = (id: string) => wishlistIds.includes(id);

  const toggleWishlist = async (propertyId: string) => {
    // Optimistic update
    setWishlistIds(prev =>
      prev.includes(propertyId) ? prev.filter(id => id !== propertyId) : [...prev, propertyId]
    );

    try {
      const data = await api.toggleWishlist(propertyId);
      if (data.success) {
        setWishlistIds(data.wishlistIds);
      }
    } catch (err) {
      console.error('Failed to toggle wishlist', err);
    }
  };

  const resetFilters = () => {
    setFilters({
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

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  return (
    <StayContext.Provider
      value={{
        properties,
        isLoading,
        selectedCity,
        setSelectedCity,
        selectedCategory,
        setSelectedCategory,
        searchQuery,
        setSearchQuery,
        checkInDate,
        setCheckInDate,
        checkOutDate,
        setCheckOutDate,
        guestsCount,
        setGuestsCount,
        filters,
        setFilters,
        activeFiltersCount,
        resetFilters,
        wishlistIds,
        isWishlisted,
        toggleWishlist,
        isFilterModalOpen,
        openFilterModal: () => setIsFilterModalOpen(true),
        closeFilterModal: () => setIsFilterModalOpen(false),
        refreshProperties: fetchProperties,
        formatCurrency
      }}
    >
      {children}
    </StayContext.Provider>
  );
};

export const useStays = () => {
  const context = useContext(StayContext);
  if (!context) throw new Error('useStays must be used within a StayProvider');
  return context;
};
