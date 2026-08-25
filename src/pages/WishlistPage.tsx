import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Sparkles, Compass, ShieldCheck } from 'lucide-react';
import { useStays } from '../context/StayContext';
import { useAuth } from '../context/AuthContext';
import { PropertyCard } from '../components/PropertyCard';

export const WishlistPage: React.FC = () => {
  const { wishlistIds, properties } = useStays();
  const { isAuthenticated, openAuthModal } = useAuth();

  const savedProperties = properties.filter((p) => wishlistIds.includes(p.id));

  return (
    <div id="wishlist-page" className="min-h-screen pb-20 lg:pb-12 bg-[#FCFAF7]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-heading font-bold text-2xl sm:text-3xl text-[#1F2937] flex items-center gap-2">
              <span>Saved Stays</span>
              <span className="text-xs bg-[#FAF3EA] text-[#C85A17] px-2.5 py-1 rounded-full font-sans font-bold border border-[#F6D8A8]">
                {savedProperties.length} Saved
              </span>
            </h1>
            <p className="text-xs text-[#78716C] mt-1">
              Keep track of your favorite riverside ashrams, heritage homestays and cottages for Kumbh Mela.
            </p>
          </div>

          {!isAuthenticated && (
            <button
              onClick={() => openAuthModal('login', 'Log in to sync your saved stays across all devices')}
              className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-[#EFE8DE] hover:border-[#C85A17] text-[#1F2937] rounded-full text-xs font-semibold shadow-2xs transition-colors self-start sm:self-auto cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#C85A17]" />
              <span>Log in to sync wishlist</span>
            </button>
          )}
        </div>

        {savedProperties.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {savedProperties.map((prop) => (
              <PropertyCard key={prop.id} property={prop} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white border border-[#EFE8DE] rounded-3xl p-8 max-w-md mx-auto space-y-3">
            <Heart className="w-12 h-12 text-[#E7DFC6] mx-auto" />
            <h3 className="font-heading font-bold text-base text-[#1F2937]">No saved stays yet</h3>
            <p className="text-xs text-[#78716C]">
              As you browse KumbhNivas, tap the heart icon on any stay card to save your favorite options here.
            </p>
            <Link
              to="/explore"
              className="inline-block mt-3 px-5 py-2.5 bg-[#C85A17] text-white rounded-full text-xs font-bold shadow-xs"
            >
              Explore Stays
            </Link>
          </div>
        )}

      </div>
    </div>
  );
};
