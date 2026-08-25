import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Star, MapPin, ShieldCheck, Sparkles, ArrowUpRight, Users, Bed } from 'lucide-react';
import { Property } from '../types';
import { useStays } from '../context/StayContext';
import { useAuth } from '../context/AuthContext';
import { SafeImage } from './SafeImage';

interface PropertyCardProps {
  property: Property;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({ property }) => {
  const { isWishlisted, toggleWishlist, formatCurrency } = useStays();
  const { requireAuth } = useAuth();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const isSaved = isWishlisted(property.id);
  const isVerified = property.verificationStatus === 'verified' || property.host?.isVerified;

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const isAuthed = requireAuth({
      type: 'WISHLIST',
      payload: { propertyId: property.id },
      onResume: () => toggleWishlist(property.id),
      message: `Log in to save "${property.title}" to your wishlist`
    });

    if (isAuthed) {
      toggleWishlist(property.id);
    }
  };

  // Get short stay type badge
  const getBadgeType = () => {
    if (property.area.toLowerCase().includes('trimbak')) return 'Trimbakeshwar';
    if (property.area.toLowerCase().includes('panchavati') || property.area.toLowerCase().includes('ramkund')) return 'Panchavati';
    if (property.area.toLowerCase().includes('gangapur') || property.title.toLowerCase().includes('vineyard') || property.title.toLowerCase().includes('sula')) return 'Vineyard Estate';
    if (property.title.toLowerCase().includes('wada') || property.propertyType.toLowerCase().includes('wada')) return 'Heritage Wada';
    return property.propertyType.split(' ')[0] || 'Nashik Stay';
  };

  return (
    <div 
      id={`property-card-${property.id}`}
      className="group flex flex-col bg-white border border-[#E7E1D8] hover:border-[#D5CABE] rounded-2xl overflow-hidden hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] transition-all duration-300 relative"
    >
      <Link to={`/stay/${property.id}`} className="block relative">
        {/* Photo Container */}
        <div className="relative aspect-[16/11] w-full overflow-hidden bg-[#F4EFEA]">
          <SafeImage
            src={property.images[0]}
            alt={property.title}
            className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-500 ease-out"
            fallbackText={property.title}
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20" />

          {/* Top Badges */}
          <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 z-10">
            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wide uppercase bg-black/60 backdrop-blur-md text-white border border-white/10">
              {getBadgeType()}
            </span>
            {isVerified && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-600/90 text-white backdrop-blur-xs shadow-xs">
                <ShieldCheck className="w-2.5 h-2.5 text-white" />
                Verified
              </span>
            )}
            {property.host.isSuperhost && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white/95 text-[#1F2937] backdrop-blur-xs shadow-xs">
                <Sparkles className="w-2.5 h-2.5 text-[#B85014]" />
                Superhost
              </span>
            )}
          </div>

          {/* Save Button */}
          <button
            id={`btn-wishlist-${property.id}`}
            type="button"
            onClick={handleWishlistClick}
            aria-label="Save to wishlist"
            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-[#1F2937] backdrop-blur-xs flex items-center justify-center shadow-xs z-10 transition-transform active:scale-90"
          >
            <Heart 
              className={`w-4 h-4 transition-colors ${
                isSaved ? 'text-[#DC2626] fill-[#DC2626]' : 'text-[#44403C] hover:text-[#DC2626]'
              }`} 
            />
          </button>

          {/* Bottom Photo Overlay: Distance to key spot */}
          <div className="absolute bottom-2.5 left-3 right-3 z-10 flex items-center justify-between text-white text-[11px]">
            <div className="flex items-center gap-1 font-medium drop-shadow-xs truncate max-w-[80%]">
              <MapPin className="w-3 h-3 text-[#FDE68A] shrink-0" />
              <span className="truncate">{property.distanceToGhats}</span>
            </div>
            <div className="flex items-center gap-1 font-bold bg-black/50 backdrop-blur-xs px-2 py-0.5 rounded-full text-[10px] border border-white/10 shrink-0">
              <Star className="w-3 h-3 text-[#F59E0B] fill-[#F59E0B]" />
              <span>{property.rating.toFixed(1)}</span>
            </div>
          </div>
        </div>
      </Link>

      {/* Card Body */}
      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
        <div>
          {/* Locality & Capacity */}
          <div className="flex items-center justify-between text-[11px] text-[#78716C] font-medium">
            <span className="truncate">{property.area}, Nashik</span>
            <span className="shrink-0 flex items-center gap-1">
              <Users className="w-3 h-3" />
              <span>{property.guestCapacity} guests</span>
            </span>
          </div>

          {/* Title */}
          <Link to={`/stay/${property.id}`} className="block mt-1 group-hover:text-[#B85014] transition-colors">
            <h3 className="font-heading font-semibold text-base text-[#1F2937] leading-snug line-clamp-1">
              {property.title}
            </h3>
          </Link>

          {/* Tagline */}
          <p className="text-xs text-[#57534E] mt-1 line-clamp-1 leading-relaxed">
            {property.tagline}
          </p>
        </div>

        {/* Footer: Price + View CTA */}
        <div className="pt-3 border-t border-[#F4EFEA] flex items-center justify-between">
          <div className="flex items-baseline gap-1">
            <span className="text-base font-bold text-[#1F2937] tracking-tight">
              {formatCurrency(property.pricePerNight)}
            </span>
            <span className="text-xs text-[#78716C]">/ night</span>
          </div>

          <Link
            to={`/stay/${property.id}`}
            id={`btn-view-${property.id}`}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#B85014] group-hover:text-[#963E0B] transition-colors px-2.5 py-1 rounded-lg bg-[#FAF5F0] hover:bg-[#F3ECE4]"
          >
            <span>View Stay</span>
            <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </Link>
        </div>
      </div>
    </div>
  );
};
