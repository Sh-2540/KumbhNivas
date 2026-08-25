import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  MapPin, 
  Clock, 
  Sparkles, 
  ArrowLeft, 
  Compass, 
  Building2, 
  CheckCircle2, 
  ChevronRight, 
  Calendar,
  Share2,
  Navigation
} from 'lucide-react';
import { NASHIK_DESTINATIONS, NASHIK_POINTS_OF_INTEREST } from '../data/seedData';
import { NashikDestination, Property } from '../types';
import { useStays } from '../context/StayContext';
import { PropertyCard } from '../components/PropertyCard';

export const DestinationDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { properties, setSearchQuery } = useStays();

  const [destination, setDestination] = useState<NashikDestination | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!id) return;
    const found = NASHIK_DESTINATIONS.find(
      d => d.id === id || d.name.toLowerCase() === id.toLowerCase() || d.id === id.toLowerCase()
    );
    if (found) {
      setDestination(found);
      window.scrollTo(0, 0);
    }
  }, [id]);

  if (!destination) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center bg-[#FCFAF7]">
        <div className="w-16 h-16 rounded-full bg-[#FAF3EA] text-[#C85A17] flex items-center justify-center mb-4">
          <Compass className="w-8 h-8" />
        </div>
        <h2 className="font-heading font-bold text-2xl text-[#1F2937]">Destination Not Found</h2>
        <p className="text-xs text-[#78716C] mt-2 max-w-sm">
          We couldn't locate this Nashik destination. Explore our curated list of spiritual ghats, vineyards, and Sahyadri viewpoints.
        </p>
        <Link
          to="/explore"
          className="mt-5 px-6 py-2.5 bg-[#C85A17] hover:bg-[#B34D10] text-white rounded-full text-xs font-bold transition-all shadow-xs"
        >
          Browse All Destinations
        </Link>
      </div>
    );
  }

  // Find nearby stays matching this destination's name, area or category
  const destNameLower = destination.name.toLowerCase();
  const nearbyStays = properties.filter((p) => {
    const pArea = p.area.toLowerCase();
    const pTitle = p.title.toLowerCase();
    const pDesc = p.description.toLowerCase();
    return (
      pArea.includes(destNameLower) ||
      pTitle.includes(destNameLower) ||
      pDesc.includes(destNameLower) ||
      destNameLower.includes(pArea)
    );
  });

  // Fallback to top stays if none specifically match
  const displayStays = nearbyStays.length > 0 ? nearbyStays : properties.slice(0, 4);

  // Nearby POIs
  const nearbyPois = NASHIK_POINTS_OF_INTEREST.filter(poi => 
    poi.area.toLowerCase().includes(destNameLower) ||
    destNameLower.includes(poi.area.toLowerCase()) ||
    poi.title.toLowerCase().includes(destNameLower)
  );

  const handleSearchStays = () => {
    setSearchQuery(destination.name);
    navigate(`/explore?destination=${encodeURIComponent(destination.name)}`);
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const getCategoryBadge = (cat: string) => {
    switch (cat) {
      case 'spiritual': return { label: 'Spiritual Heritage', bg: 'bg-[#FAF3EA] text-[#C85A17] border-[#F6D8A8]' };
      case 'vineyard': return { label: 'Wine Capital of India', bg: 'bg-[#FDF2F8] text-[#9D174D] border-[#FBCFE8]' };
      case 'nature': return { label: 'Sahyadri Nature & Ghats', bg: 'bg-[#F0FDF4] text-[#166534] border-[#BBF7D0]' };
      case 'heritage': return { label: 'Ancient Heritage Caves', bg: 'bg-[#FEFCE8] text-[#854D0E] border-[#FEF08A]' };
      case 'food': return { label: 'Nashik Culinary Trail', bg: 'bg-[#FFF7ED] text-[#C2410C] border-[#FFEDD5]' };
      default: return { label: 'Nashik Highlight', bg: 'bg-[#FAF6F0] text-[#1F2937] border-[#EFE8DE]' };
    }
  };

  const badgeInfo = getCategoryBadge(destination.category);

  return (
    <div id="destination-detail-page" className="min-h-screen pb-24 lg:pb-16 bg-[#FCFAF7]">
      
      {/* Breadcrumb & Top Bar */}
      <div className="bg-white border-b border-[#EFE8DE] sticky top-0 z-30 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#78716C] overflow-hidden">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-1 hover:text-[#1F2937] transition-colors shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
            <span>/</span>
            <Link to="/explore" className="hover:text-[#1F2937] transition-colors shrink-0">
              Explore
            </Link>
            <span>/</span>
            <span className="text-[#1F2937] font-bold truncate">{destination.name}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#EFE8DE] bg-[#FAF6F0] hover:bg-[#F5EFE6] text-xs font-bold text-[#1F2937] transition-colors"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>{copied ? 'Copied Link!' : 'Share'}</span>
            </button>
            <button
              onClick={handleSearchStays}
              className="px-4 py-1.5 rounded-full bg-[#C85A17] hover:bg-[#B34D10] text-white text-xs font-bold transition-all shadow-xs"
            >
              Find Stays Nearby
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-8">
        
        {/* Hero Banner */}
        <div className="relative rounded-3xl overflow-hidden shadow-sm bg-black aspect-[21/9] min-h-[300px] max-h-[460px]">
          <img
            src={destination.image}
            alt={destination.name}
            className="w-full h-full object-cover object-center opacity-90"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10" />

          {/* Hero Content */}
          <div className="absolute bottom-6 left-6 right-6 sm:bottom-10 sm:left-10 sm:right-10 text-white flex flex-col justify-end">
            <div className="flex flex-wrap items-center gap-2.5 mb-2.5">
              <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${badgeInfo.bg}`}>
                {badgeInfo.label}
              </span>
              <span className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-white text-xs font-medium border border-white/20">
                {destination.staysCount} verified stays nearby
              </span>
            </div>

            <div className="flex flex-wrap items-baseline gap-3">
              <h1 className="font-heading font-bold text-3xl sm:text-5xl text-white tracking-tight drop-shadow-sm">
                {destination.name}
              </h1>
              {destination.marathiName && (
                <span className="font-sans text-xl sm:text-2xl text-[#FDE68A] font-semibold drop-shadow-xs">
                  {destination.marathiName}
                </span>
              )}
            </div>

            <p className="text-sm sm:text-base text-white/90 max-w-2xl mt-2 font-normal line-clamp-2">
              {destination.tagline}
            </p>
          </div>
        </div>

        {/* Overview & Highlights Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Main Info */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* About Section */}
            <div className="bg-white border border-[#EFE8DE] rounded-3xl p-6 sm:p-8 shadow-xs space-y-4">
              <h2 className="font-heading font-bold text-xl text-[#1F2937]">
                About {destination.name}
              </h2>
              <p className="text-sm text-[#57534E] leading-relaxed">
                {destination.description}
              </p>

              {/* Highlights */}
              {destination.highlights && destination.highlights.length > 0 && (
                <div className="pt-4 border-t border-[#F5EFE6] space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#78716C]">
                    Key Highlights & Landmarks
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {destination.highlights.map((h, i) => (
                      <div key={i} className="flex items-start gap-2.5 bg-[#FAF6F0] p-3 rounded-2xl border border-[#EFE8DE]">
                        <CheckCircle2 className="w-4 h-4 text-[#C85A17] shrink-0 mt-0.5" />
                        <span className="text-xs font-medium text-[#1F2937]">{h}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Kumbh Mela / Cultural Significance */}
            {destination.kumbhSignificance && (
              <div className="bg-[#FAF3EA] border border-[#F6D8A8] rounded-3xl p-6 sm:p-8 space-y-3 shadow-xs">
                <div className="flex items-center gap-2 text-[#C85A17]">
                  <Sparkles className="w-5 h-5" />
                  <h3 className="font-heading font-bold text-lg text-[#1F2937]">
                    Kumbh Mela & Pilgrimage Heritage
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-[#78350F] leading-relaxed">
                  {destination.kumbhSignificance}
                </p>
              </div>
            )}

            {/* Nearby Attractions */}
            {nearbyPois.length > 0 && (
              <div className="space-y-4">
                <h2 className="font-heading font-bold text-xl text-[#1F2937]">
                  Points of Interest Near {destination.name}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {nearbyPois.map((poi) => (
                    <div key={poi.id} className="bg-white border border-[#EFE8DE] rounded-2xl p-4 flex gap-3 shadow-2xs">
                      <img
                        src={poi.image}
                        alt={poi.title}
                        className="w-20 h-20 rounded-xl object-cover shrink-0"
                        referrerPolicy="no-referrer"
                      />
                      <div className="flex-1 min-w-0">
                        <span className="text-[10px] font-bold uppercase text-[#C85A17] tracking-wider">
                          {poi.category}
                        </span>
                        <h4 className="font-bold text-sm text-[#1F2937] truncate">{poi.title}</h4>
                        <p className="text-xs text-[#78716C] line-clamp-2 mt-0.5">{poi.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>

          {/* Sidebar Info Card */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white border border-[#EFE8DE] rounded-3xl p-6 shadow-xs space-y-5 sticky top-20">
              <h3 className="font-heading font-bold text-base text-[#1F2937]">
                Visitor Essentials
              </h3>

              <div className="space-y-4 text-xs">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-[#FAF3EA] text-[#C85A17] flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-[#1F2937] block">Location</span>
                    <span className="text-[#78716C]">{destination.distanceFromCityCenter}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-[#FAF3EA] text-[#C85A17] flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-[#1F2937] block">Best Time to Visit</span>
                    <span className="text-[#78716C]">{destination.bestTimeToVisit}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-[#FAF3EA] text-[#C85A17] flex items-center justify-center shrink-0">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-[#1F2937] block">Accommodations</span>
                    <span className="text-[#78716C]">{destination.staysCount} stays available nearby</span>
                  </div>
                </div>
              </div>

              <button
                onClick={handleSearchStays}
                className="w-full py-3 bg-[#C85A17] hover:bg-[#B34D10] text-white rounded-2xl text-xs font-bold transition-all shadow-xs text-center flex items-center justify-center gap-2"
              >
                <Compass className="w-4 h-4" />
                <span>Search Accommodations Here</span>
              </button>
            </div>
          </div>

        </div>

        {/* Accommodations in this Destination Section */}
        <div className="pt-8 border-t border-[#EFE8DE] space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-heading font-bold text-2xl text-[#1F2937]">
                Verified Stays in & around {destination.name}
              </h2>
              <p className="text-xs text-[#78716C] mt-0.5">
                Authentic pilgrim suites, wadas, homestays, and lakeside cottages in this destination.
              </p>
            </div>

            <button
              onClick={handleSearchStays}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#C85A17] hover:underline"
            >
              <span>View all matching stays</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {displayStays.map((prop) => (
              <PropertyCard key={prop.id} property={prop} />
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
