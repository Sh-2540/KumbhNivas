import React, { useEffect, useState, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  APIProvider, 
  Map, 
  AdvancedMarker, 
  useMap 
} from '@vis.gl/react-google-maps';
import { Property, NashikPointOfInterest, POICategory } from '../types';
import { useStays } from '../context/StayContext';
import { api } from '../services/api';
import { 
  MapPin, 
  Star, 
  X, 
  ArrowRight, 
  EyeOff, 
  Sparkles, 
  Waves, 
  Mountain, 
  Wine, 
  Train, 
  Compass, 
  Landmark, 
  Clock,
  UtensilsCrossed,
  LocateFixed,
  Layers
} from 'lucide-react';

interface InteractiveMapProps {
  properties: Property[];
  pois?: NashikPointOfInterest[];
  center?: [number, number];
  zoom?: number;
  selectedPropertyId?: string | null;
  onSelectProperty?: (property: Property | null) => void;
  heightClass?: string;
  singlePropertyMode?: boolean;
  activePoiCategory?: POICategory;
  onPoiCategoryChange?: (cat: POICategory) => void;
}

// Sub-component to handle map centering and bounds fitting
const MapCameraController: React.FC<{
  center: [number, number];
  zoom: number;
  points: { lat: number; lng: number }[];
  singlePropertyMode?: boolean;
}> = ({ center, zoom, points, singlePropertyMode }) => {
  const map = useMap('kumbhnivas-google-map');
  const prevCenterRef = useRef<[number, number]>(center);

  // Pan to center if center prop changes explicitly
  useEffect(() => {
    if (!map) return;
    if (prevCenterRef.current[0] !== center[0] || prevCenterRef.current[1] !== center[1]) {
      map.panTo({ lat: center[0], lng: center[1] });
      prevCenterRef.current = center;
    }
  }, [map, center]);

  // Fit bounds when multiple points exist and not in single-property view
  useEffect(() => {
    if (!map || singlePropertyMode || points.length <= 1) return;
    if (typeof window !== 'undefined' && (window as any).google?.maps) {
      const bounds = new (window as any).google.maps.LatLngBounds();
      points.forEach(pt => bounds.extend({ lat: pt.lat, lng: pt.lng }));
      map.fitBounds(bounds, { top: 60, right: 40, bottom: 60, left: 40 });
    }
  }, [map, points, singlePropertyMode]);

  return null;
};

// Sub-component to render privacy radius circle for approximate property locations
const MapPrivacyCircle: React.FC<{
  lat: number;
  lng: number;
  radius?: number;
}> = ({ lat, lng, radius = 350 }) => {
  const map = useMap('kumbhnivas-google-map');
  const circleRef = useRef<google.maps.Circle | null>(null);

  useEffect(() => {
    if (!map || typeof window === 'undefined' || !(window as any).google?.maps) return;

    const circle = new (window as any).google.maps.Circle({
      map,
      center: { lat, lng },
      radius,
      fillColor: '#B85014',
      fillOpacity: 0.18,
      strokeColor: '#B85014',
      strokeOpacity: 0.6,
      strokeWeight: 1.5,
      clickable: false,
    });

    circleRef.current = circle;

    return () => {
      circle.setMap(null);
    };
  }, [map, lat, lng, radius]);

  return null;
};

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  properties,
  pois = [],
  center = [19.9975, 73.7898], // Nashik Center
  zoom = 12,
  selectedPropertyId = null,
  onSelectProperty,
  heightClass = 'h-[calc(100vh-140px)]',
  singlePropertyMode = false,
  activePoiCategory = 'all',
  onPoiCategoryChange
}) => {
  const navigate = useNavigate();
  const { formatCurrency } = useStays();

  const [activeProperty, setActiveProperty] = useState<Property | null>(null);
  const [activePoi, setActivePoi] = useState<NashikPointOfInterest | null>(null);
  const [apiKey, setApiKey] = useState<string>(() => {
    return (import.meta as any).env?.VITE_GOOGLE_MAPS_API_KEY || '';
  });

  // Fetch Google Maps API Key if not present in env
  useEffect(() => {
    if (!apiKey) {
      api.getConfig().then((res) => {
        if (res.googleMapsApiKey) {
          setApiKey(res.googleMapsApiKey);
        }
      });
    }
  }, [apiKey]);

  // Set active property if selectedPropertyId changes
  useEffect(() => {
    if (selectedPropertyId) {
      const found = properties.find(p => p.id === selectedPropertyId);
      if (found) {
        setActiveProperty(found);
        setActivePoi(null);
      }
    }
  }, [selectedPropertyId, properties]);

  // Filter POIs based on active category
  const filteredPois = useMemo(() => {
    if (activePoiCategory === 'all') return pois;
    if (activePoiCategory === 'accommodation') return [];
    return pois.filter(p => p.category === activePoiCategory);
  }, [pois, activePoiCategory]);

  // Filter properties based on active category
  const showProperties = activePoiCategory === 'all' || activePoiCategory === 'accommodation';

  // Compute all points for bounds fitting
  const allPoints = useMemo(() => {
    const points: { lat: number; lng: number }[] = [];
    if (showProperties) {
      properties.forEach(p => points.push({ lat: p.lat, lng: p.lng }));
    }
    filteredPois.forEach(p => points.push({ lat: p.lat, lng: p.lng }));
    return points;
  }, [showProperties, properties, filteredPois]);

  const categories: { id: POICategory; label: string; icon: any }[] = [
    { id: 'all', label: 'All Nashik Places', icon: Compass },
    { id: 'accommodation', label: 'Stays', icon: MapPin },
    { id: 'temple', label: 'Temples', icon: Landmark },
    { id: 'ghat', label: 'Ghats', icon: Waves },
    { id: 'vineyard', label: 'Vineyards', icon: Wine },
    { id: 'nature', label: 'Nature & Hills', icon: Mountain },
    { id: 'food', label: 'Misal & Food', icon: UtensilsCrossed },
    { id: 'attraction', label: 'Attractions', icon: Sparkles },
    { id: 'transport', label: 'Transport', icon: Train },
  ];

  const getPoiCategoryStyle = (cat: string) => {
    switch (cat) {
      case 'temple': return { bg: 'bg-[#D97706]', symbol: '🛕' };
      case 'ghat': return { bg: 'bg-[#0284C7]', symbol: '🌊' };
      case 'vineyard': return { bg: 'bg-[#881337]', symbol: '🍇' };
      case 'nature': return { bg: 'bg-[#059669]', symbol: '⛰️' };
      case 'food': return { bg: 'bg-[#EA580C]', symbol: '🍲' };
      case 'attraction': return { bg: 'bg-[#7C3AED]', symbol: '🏛️' };
      case 'transport': return { bg: 'bg-[#1E293B]', symbol: '🚆' };
      default: return { bg: 'bg-[#4B5563]', symbol: '📍' };
    }
  };

  return (
    <div className={`relative w-full ${heightClass} rounded-2xl overflow-hidden border border-[#E7E1D8] shadow-xs bg-[#F4EFEA]`}>
      
      {/* Category Pills on Top of Map */}
      {onPoiCategoryChange && (
        <div className="absolute top-3 left-3 right-3 z-10 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isSelected = activePoiCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => onPoiCategoryChange(cat.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold backdrop-blur-md flex items-center gap-1.5 shadow-xs shrink-0 transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#1F2937] text-white shadow-md'
                    : 'bg-white/95 text-[#44403C] hover:bg-white border border-[#E7E1D8]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Google Maps API Provider */}
      <APIProvider apiKey={apiKey}>
        <Map
          id="kumbhnivas-google-map"
          mapId="DEMO_MAP_ID"
          defaultCenter={{ lat: center[0], lng: center[1] }}
          defaultZoom={zoom}
          gestureHandling="greedy"
          disableDefaultUI={false}
          mapTypeControl={true}
          streetViewControl={false}
          fullscreenControl={true}
          zoomControl={true}
          style={{ width: '100%', height: '100%' }}
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        >
          {/* Map Camera Controller for bounds & centering */}
          <MapCameraController 
            center={center} 
            zoom={zoom} 
            points={allPoints} 
            singlePropertyMode={singlePropertyMode} 
          />

          {/* Privacy Circle for single property approximate location */}
          {singlePropertyMode && properties[0]?.isApproximateLocation && (
            <MapPrivacyCircle lat={properties[0].lat} lng={properties[0].lng} radius={350} />
          )}

          {/* 1. Property Accommodation Advanced Markers */}
          {showProperties && properties.map((prop) => {
            const isSelected = selectedPropertyId === prop.id || activeProperty?.id === prop.id;
            const priceText = `₹${(prop.pricePerNight / 1000).toFixed(1)}k`;

            return (
              <AdvancedMarker
                key={prop.id}
                position={{ lat: prop.lat, lng: prop.lng }}
                title={prop.title}
                onClick={() => {
                  setActivePoi(null);
                  setActiveProperty(prop);
                  if (onSelectProperty) onSelectProperty(prop);
                }}
              >
                <div 
                  className={`cursor-pointer font-sans text-xs font-bold px-2.5 py-1 rounded-full shadow-md transition-transform hover:scale-110 flex items-center gap-1 whitespace-nowrap select-none ${
                    isSelected 
                      ? 'bg-[#1F2937] text-white ring-2 ring-[#B85014] scale-110' 
                      : 'bg-[#B85014] text-white hover:bg-[#963E0B]'
                  }`}
                >
                  <span>{priceText}</span>
                </div>
              </AdvancedMarker>
            );
          })}

          {/* 2. Nashik POI Advanced Markers */}
          {filteredPois.map((poi) => {
            const isSelected = activePoi?.id === poi.id;
            const style = getPoiCategoryStyle(poi.category);

            return (
              <AdvancedMarker
                key={poi.id}
                position={{ lat: poi.lat, lng: poi.lng }}
                title={poi.title}
                onClick={() => {
                  setActiveProperty(null);
                  setActivePoi(poi);
                }}
              >
                <div 
                  className={`cursor-pointer px-2.5 py-1 rounded-full shadow-md transition-transform hover:scale-110 flex items-center gap-1 whitespace-nowrap text-xs font-semibold text-white select-none ${style.bg} ${
                    isSelected ? 'ring-2 ring-white scale-110 shadow-lg' : ''
                  }`}
                >
                  <span>{style.symbol}</span>
                  <span className="max-w-[90px] truncate text-[11px] font-bold">
                    {poi.title.split(' ')[0]}
                  </span>
                </div>
              </AdvancedMarker>
            );
          })}
        </Map>
      </APIProvider>

      {/* Approximate Privacy Badge */}
      <div className="absolute bottom-3 left-3 z-10 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full border border-[#E7E1D8] shadow-xs text-[11px] font-semibold text-[#57534E] flex items-center gap-1.5 pointer-events-none">
        <EyeOff className="w-3 h-3 text-[#B85014]" />
        <span>Approximate stay radius shown for privacy</span>
      </div>

      {/* Floating Property Preview Card */}
      {activeProperty && (
        <div 
          id="map-property-preview-card"
          className="absolute bottom-12 left-4 right-4 sm:left-auto sm:right-6 sm:w-84 z-20 bg-white border border-[#E7E1D8] rounded-2xl shadow-xl p-3 animate-in slide-in-from-bottom-3 duration-200"
        >
          <button
            onClick={() => setActiveProperty(null)}
            className="absolute top-2 right-2 p-1 bg-white/90 rounded-full text-[#78716C] hover:text-[#1F2937] shadow-xs z-10 cursor-pointer"
            aria-label="Close preview"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex gap-3">
            <img
              src={activeProperty.images[0]}
              alt={activeProperty.title}
              className="w-24 h-24 rounded-xl object-cover shrink-0 bg-[#F4EFEA]"
              referrerPolicy="no-referrer"
            />
            <div className="flex flex-col justify-between flex-1 min-w-0">
              <div>
                <div className="flex items-center gap-1 text-[11px] font-semibold text-[#78716C] truncate">
                  <MapPin className="w-3 h-3 text-[#B85014] shrink-0" />
                  <span className="truncate">{activeProperty.area}</span>
                </div>
                <h4 className="font-heading font-bold text-xs text-[#1F2937] line-clamp-1 mt-0.5">
                  {activeProperty.title}
                </h4>
                <div className="flex items-center gap-1 text-[11px] text-[#1F2937] font-semibold mt-1">
                  <Star className="w-3 h-3 text-[#F59E0B] fill-[#F59E0B]" />
                  <span>{activeProperty.rating.toFixed(1)}</span>
                  <span className="text-[#78716C]">({activeProperty.reviewCount})</span>
                </div>
              </div>

              <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-[#F4EFEA]">
                <span className="text-xs font-bold text-[#1F2937]">
                  {formatCurrency(activeProperty.pricePerNight)} <span className="font-normal text-[10px] text-[#78716C]">/ night</span>
                </span>
                <button
                  onClick={() => navigate(`/stay/${activeProperty.id}`)}
                  className="flex items-center gap-1 text-[11px] font-bold text-[#B85014] hover:underline cursor-pointer"
                >
                  <span>Book</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Nashik POI Preview Card */}
      {activePoi && (
        <div 
          id="map-poi-preview-card"
          className="absolute bottom-12 left-4 right-4 sm:left-auto sm:right-6 sm:w-84 z-20 bg-white border border-[#E7E1D8] rounded-2xl shadow-xl p-3.5 animate-in slide-in-from-bottom-3 duration-200"
        >
          <button
            onClick={() => setActivePoi(null)}
            className="absolute top-2 right-2 p-1 bg-white/90 rounded-full text-[#78716C] hover:text-[#1F2937] shadow-xs z-10 cursor-pointer"
            aria-label="Close preview"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex gap-3">
            <img
              src={activePoi.image}
              alt={activePoi.title}
              className="w-20 h-20 rounded-xl object-cover shrink-0 bg-[#F4EFEA]"
              referrerPolicy="no-referrer"
            />
            <div className="flex-1 min-w-0">
              <span className="px-2 py-0.5 bg-[#FAF5F0] text-[#B85014] text-[10px] font-bold uppercase rounded-md tracking-wider">
                {activePoi.category}
              </span>
              <h4 className="font-heading font-bold text-xs text-[#1F2937] line-clamp-1 mt-1">
                {activePoi.title}
              </h4>
              <p className="text-[11px] text-[#57534E] line-clamp-2 mt-0.5">
                {activePoi.description}
              </p>
              {activePoi.timings && (
                <div className="flex items-center gap-1 text-[10px] text-[#78716C] mt-1">
                  <Clock className="w-3 h-3 text-[#78716C]" />
                  <span>{activePoi.timings}</span>
                </div>
              )}
            </div>
          </div>

          <div className="mt-2.5 pt-2 border-t border-[#F4EFEA] flex items-center justify-between">
            <span className="text-[11px] font-semibold text-[#78716C]">
              {activePoi.area}
            </span>
            <button
              onClick={() => {
                navigate(`/explore?search=${encodeURIComponent(activePoi.title.split(' ')[0])}`);
              }}
              className="text-xs font-bold text-[#B85014] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>Find stays nearby</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
