import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, ArrowRight, Compass } from 'lucide-react';
import { NashikDestination } from '../types';
import { useStays } from '../context/StayContext';

interface DestinationCardProps {
  destination: NashikDestination;
  compact?: boolean;
}

export const DestinationCard: React.FC<DestinationCardProps> = ({ destination, compact = false }) => {
  const navigate = useNavigate();
  const { setSearchQuery } = useStays();

  const handleSelect = () => {
    navigate(`/destination/${destination.id}`);
  };

  const getCategoryLabel = () => {
    switch (destination.category) {
      case 'spiritual': return 'Spiritual Heritage';
      case 'vineyard': return 'Wine Capital';
      case 'nature': return 'Sahyadri Nature';
      case 'heritage': return 'Ancient Heritage';
      case 'food': return 'Culinary Trail';
      case 'weekend': return 'Weekend Retreat';
      default: return 'Discover Nashik';
    }
  };

  return (
    <div
      id={`dest-card-${destination.id}`}
      onClick={handleSelect}
      className="group relative cursor-pointer overflow-hidden rounded-2xl bg-white border border-[#E7E1D8] hover:border-[#D5CABE] hover:shadow-[0_10px_25px_rgba(0,0,0,0.06)] transition-all duration-300 flex flex-col"
    >
      {/* Image Banner */}
      <div className="relative aspect-[16/11] overflow-hidden bg-[#F4EFEA]">
        <img
          src={destination.image}
          alt={destination.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          referrerPolicy="no-referrer"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        
        {/* Category Badge & Stays count */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-10">
          <span className="px-2.5 py-1 bg-black/60 backdrop-blur-md text-white text-[10px] font-bold tracking-wider rounded-full uppercase border border-white/10">
            {getCategoryLabel()}
          </span>
          <span className="px-2.5 py-1 bg-white/95 backdrop-blur-md text-[#1F2937] text-[11px] font-bold rounded-full shadow-xs">
            {destination.staysCount} stays
          </span>
        </div>

        {/* Name Overlay on Image */}
        <div className="absolute bottom-3 left-3 right-3 text-white z-10">
          <div className="flex items-baseline gap-2">
            <h3 className="font-heading text-lg font-bold tracking-tight text-white drop-shadow-xs">
              {destination.name}
            </h3>
            {destination.marathiName && (
              <span className="text-xs text-white/80 font-medium">
                {destination.marathiName}
              </span>
            )}
          </div>
          <p className="text-[11px] text-white/90 line-clamp-1 mt-0.5 font-normal">
            {destination.tagline}
          </p>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-3.5 flex-1 flex flex-col justify-between space-y-2.5">
        <p className="text-xs text-[#57534E] line-clamp-2 leading-relaxed">
          {destination.description}
        </p>

        <div className="pt-2 border-t border-[#F4EFEA] flex items-center justify-between text-[11px] text-[#78716C]">
          <div className="flex items-center gap-1 truncate max-w-[65%]">
            <MapPin className="w-3 h-3 text-[#B85014] shrink-0" />
            <span className="truncate">{destination.distanceFromCityCenter}</span>
          </div>
          <span className="font-bold text-[#B85014] flex items-center gap-1 group-hover:translate-x-0.5 transition-transform shrink-0">
            <span>Stays nearby</span>
            <ArrowRight className="w-3 h-3" />
          </span>
        </div>
      </div>
    </div>
  );
};
