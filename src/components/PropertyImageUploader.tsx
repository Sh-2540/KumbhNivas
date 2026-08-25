import React, { useState, useRef } from 'react';
import { 
  Upload, 
  Trash2, 
  Star, 
  ChevronLeft, 
  ChevronRight, 
  AlertCircle, 
  CheckCircle2, 
  ShieldCheck, 
  Sparkles,
  Camera,
  Layers,
  Info
} from 'lucide-react';
import { PropertyImageMeta } from '../types';
import { SafeImage } from './SafeImage';

export interface ImageItem {
  id: string;
  url: string;
  caption?: string;
  fileName?: string;
  fileSize?: number;
  isPrimary: boolean;
  sortOrder: number;
}

interface PropertyImageUploaderProps {
  images: ImageItem[];
  onChange: (images: ImageItem[]) => void;
  maxFiles?: number;
}

// Curated authentic Nashik stay presets for rapid preview / test setups
const AUTHENTIC_PRESET_ROOMS = [
  {
    title: 'Traditional Wada Courtyard & Tulsi',
    url: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80',
    caption: 'Restored Maratha courtyard with stone pillars'
  },
  {
    title: 'Spacious Guest Bedroom & Wood Bed',
    url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80',
    caption: 'Comfortable air-cooled bedroom with cotton linens'
  },
  {
    title: 'Peaceful Living Hall & Diwan',
    url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80',
    caption: 'Clean family living area with natural light'
  },
  {
    title: 'Clean Hygienic Bath & Hot Geyser',
    url: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1200&q=80',
    caption: 'Modern bathroom with 24/7 hot water geyser'
  },
  {
    title: 'Pure Vegetarian Kitchen Setup',
    url: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1200&q=80',
    caption: 'Dedicated Sattvic vegetarian cooking space'
  },
  {
    title: 'Scenic Balcony / Ghat View',
    url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80',
    caption: 'Balcony overlooking tranquil Nashik surroundings'
  }
];

export const PropertyImageUploader: React.FC<PropertyImageUploaderProps> = ({
  images,
  onChange,
  maxFiles = 12
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showPresetModal, setShowPresetModal] = useState(false);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setErrorMsg(null);

    const validExtensions = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
    const newItems: ImageItem[] = [];

    Array.from(files).forEach((file) => {
      if (!validExtensions.includes(file.type.toLowerCase())) {
        setErrorMsg('Only JPG, PNG, and WebP image formats are supported.');
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        setErrorMsg(`File "${file.name}" exceeds the 10MB maximum limit.`);
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const resultUrl = e.target?.result as string;
        if (resultUrl) {
          const currentCount = images.length + newItems.length;
          const newItem: ImageItem = {
            id: `img_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
            url: resultUrl,
            caption: '',
            fileName: file.name,
            fileSize: file.size,
            isPrimary: currentCount === 0 && newItems.length === 0,
            sortOrder: currentCount
          };
          onChange([...images, ...newItems, newItem]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const removeImage = (index: number) => {
    const updated = images.filter((_, idx) => idx !== index);
    if (updated.length > 0 && !updated.some(img => img.isPrimary)) {
      updated[0].isPrimary = true;
    }
    const reordered = updated.map((img, idx) => ({
      ...img,
      sortOrder: idx
    }));
    onChange(reordered);
  };

  const setAsCover = (index: number) => {
    const updated = images.map((img, idx) => ({
      ...img,
      isPrimary: idx === index
    }));
    // Move to front
    const selected = updated[index];
    const rest = updated.filter((_, idx) => idx !== index);
    const reordered = [selected, ...rest].map((img, idx) => ({
      ...img,
      sortOrder: idx,
      isPrimary: idx === 0
    }));
    onChange(reordered);
  };

  const moveItem = (index: number, direction: 'left' | 'right') => {
    const targetIndex = direction === 'left' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= images.length) return;

    const copy = [...images];
    const temp = copy[index];
    copy[index] = copy[targetIndex];
    copy[targetIndex] = temp;

    const reordered = copy.map((img, idx) => ({
      ...img,
      sortOrder: idx,
      isPrimary: idx === 0
    }));
    onChange(reordered);
  };

  const updateCaption = (index: number, caption: string) => {
    const updated = [...images];
    updated[index] = { ...updated[index], caption };
    onChange(updated);
  };

  const addPresetRoom = (preset: typeof AUTHENTIC_PRESET_ROOMS[0]) => {
    const newItem: ImageItem = {
      id: `img_preset_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      url: preset.url,
      caption: preset.caption,
      fileName: `${preset.title.toLowerCase().replace(/\s+/g, '_')}.jpg`,
      fileSize: 245000,
      isPrimary: images.length === 0,
      sortOrder: images.length
    };
    onChange([...images, newItem]);
  };

  return (
    <div id="property-image-uploader" className="space-y-4">
      {/* Upload Header & Counter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-1">
        <div>
          <label className="block text-xs font-bold text-[#1F2937] uppercase tracking-wider">
            Property Photographs ({images.length}/{maxFiles})
          </label>
          <p className="text-xs text-[#78716C]">
            Upload genuine photos of the rooms, bathrooms, entrance, and amenities.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowPresetModal(!showPresetModal)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C85A17] hover:text-[#9A3B05] bg-[#FDF8F3] border border-[#F0D5C2] px-3 py-1.5 rounded-lg transition-colors self-start sm:self-auto"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{showPresetModal ? 'Hide Sample Rooms' : 'Add Sample Rooms'}</span>
        </button>
      </div>

      {/* Preset rooms quick-add drawer */}
      {showPresetModal && (
        <div className="p-4 bg-[#FDF8F3] border border-[#F0D5C2] rounded-xl space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-[#9A3B05] uppercase tracking-wide flex items-center gap-1.5">
              <Camera className="w-4 h-4" />
              <span>Authentic Nashik Stay Sample Rooms</span>
            </h4>
            <span className="text-[11px] text-[#78716C]">Click any photo to add to listing</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {AUTHENTIC_PRESET_ROOMS.map((preset, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => addPresetRoom(preset)}
                className="group text-left bg-white p-2 rounded-lg border border-[#E5E0D8] hover:border-[#C85A17] transition-all flex flex-col gap-1.5"
              >
                <div className="relative aspect-video rounded overflow-hidden bg-[#F5EFE6]">
                  <SafeImage
                    src={preset.url}
                    alt={preset.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    fallbackText="Preview"
                  />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-bold text-[#1F2937] truncate">{preset.title}</p>
                  <p className="text-[10px] text-[#78716C] truncate">{preset.caption}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Drop Zone */}
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-200 ${
          dragActive
            ? 'border-[#C85A17] bg-[#FDF8F3]'
            : 'border-[#E5E0D8] hover:border-[#C85A17] hover:bg-[#FAF6F0] bg-white'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/jpg"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
        <div className="flex flex-col items-center justify-center space-y-2">
          <div className="w-12 h-12 rounded-full bg-[#FDF8F3] border border-[#F0D5C2] flex items-center justify-center text-[#C85A17]">
            <Upload className="w-6 h-6 stroke-[1.75]" />
          </div>
          <div>
            <p className="text-xs sm:text-sm font-bold text-[#1F2937]">
              Click to select photos or drag & drop here
            </p>
            <p className="text-[11px] text-[#78716C] mt-0.5">
              Supported: JPG, PNG, WebP (up to 10MB each). Min 1 photo, recommended 4+.
            </p>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {errorMsg && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Images Grid */}
      {images.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-[#78716C]">
            <span className="font-semibold text-[#1F2937]">Uploaded Gallery ({images.length})</span>
            <span>First photo is your main cover photo</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {images.map((img, index) => (
              <div
                key={img.id || index}
                className={`relative rounded-xl overflow-hidden border bg-white flex flex-col ${
                  img.isPrimary ? 'border-[#C85A17] shadow-sm' : 'border-[#E5E0D8]'
                }`}
              >
                {/* Thumbnail */}
                <div className="relative aspect-video bg-[#F5EFE6] overflow-hidden">
                  <SafeImage
                    src={img.url}
                    alt={img.caption || `Property photo ${index + 1}`}
                    className="w-full h-full object-cover"
                    fallbackText="Photo preview"
                  />

                  {/* Primary Badge */}
                  {img.isPrimary ? (
                    <span className="absolute top-2 left-2 bg-[#C85A17] text-white text-[10px] font-bold px-2 py-0.5 rounded shadow flex items-center gap-1">
                      <Star className="w-3 h-3 fill-white" />
                      <span>Cover Photo</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setAsCover(index)}
                      className="absolute top-2 left-2 bg-black/60 hover:bg-black/80 text-white text-[10px] font-semibold px-2 py-0.5 rounded shadow opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1"
                    >
                      <Star className="w-3 h-3" />
                      <span>Make Cover</span>
                    </button>
                  )}

                  {/* Quick Action Overlay */}
                  <div className="absolute top-2 right-2 flex items-center gap-1">
                    <button
                      type="button"
                      title="Move Left"
                      disabled={index === 0}
                      onClick={() => moveItem(index, 'left')}
                      className="w-7 h-7 bg-white/90 hover:bg-white text-[#1F2937] rounded-full flex items-center justify-center shadow disabled:opacity-30"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      title="Move Right"
                      disabled={index === images.length - 1}
                      onClick={() => moveItem(index, 'right')}
                      className="w-7 h-7 bg-white/90 hover:bg-white text-[#1F2937] rounded-full flex items-center justify-center shadow disabled:opacity-30"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      title="Delete Image"
                      onClick={() => removeImage(index)}
                      className="w-7 h-7 bg-red-600 hover:bg-red-700 text-white rounded-full flex items-center justify-center shadow"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Caption & Metadata Input */}
                <div className="p-2.5 bg-white border-t border-[#E5E0D8] space-y-1.5">
                  <input
                    type="text"
                    value={img.caption || ''}
                    onChange={(e) => updateCaption(index, e.target.value)}
                    placeholder="e.g. Master Bedroom / Courtyard"
                    className="w-full text-xs px-2.5 py-1.5 rounded-lg border border-[#E5E0D8] focus:border-[#C85A17] focus:outline-none placeholder-[#A8A29E]"
                  />
                  <div className="flex items-center justify-between text-[10px] text-[#A8A29E]">
                    <span className="truncate max-w-[140px]">{img.fileName || `photo_${index + 1}.jpg`}</span>
                    {!img.isPrimary && (
                      <button
                        type="button"
                        onClick={() => setAsCover(index)}
                        className="text-[#C85A17] font-semibold hover:underline"
                      >
                        Set as Cover
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Suggested Photo Checklist & Authenticity Banner */}
      <div className="p-4 bg-[#F5EFE6]/60 border border-[#EFE8DE] rounded-xl space-y-3">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="w-5 h-5 text-[#C85A17] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-[#1F2937]">
              KumbhNivas Authentic Stay Verification Standards
            </h4>
            <p className="text-xs text-[#78716C] leading-relaxed">
              To keep pilgrims and travelers safe, listings undergo review by our local team before receiving an official <strong>Verified Stay</strong> badge. Upload clear, natural photographs of your actual premises.
            </p>
          </div>
        </div>

        <div className="pt-2 border-t border-[#E5E0D8]/60 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] text-[#78716C]">
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Exterior / Gate</span>
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Bedrooms & Beds</span>
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Clean Bathroom</span>
          </div>
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Kitchen / Hall</span>
          </div>
        </div>
      </div>
    </div>
  );
};
