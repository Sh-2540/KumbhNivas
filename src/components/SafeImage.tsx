import React, { useState } from 'react';
import { ImageOff, Sparkles } from 'lucide-react';

interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src?: string;
  alt?: string;
  className?: string;
  fallbackText?: string;
  aspectRatioClass?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt = 'Image',
  className = '',
  fallbackText = 'Image unavailable',
  aspectRatioClass = '',
  ...props
}) => {
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // If no source provided or error occurred, show clean neutral fallback
  if (!src || hasError) {
    return (
      <div 
        className={`bg-[#F5EFE6] border border-[#EFE8DE] flex flex-col items-center justify-center text-center p-3 select-none text-[#78716C] ${aspectRatioClass} ${className}`}
      >
        <ImageOff className="w-6 h-6 text-[#A8A29E] stroke-[1.5] mb-1.5 opacity-70" />
        <span className="text-[11px] font-medium tracking-tight text-[#78716C] line-clamp-1">
          {fallbackText}
        </span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden ${aspectRatioClass}`}>
      {isLoading && (
        <div className="absolute inset-0 bg-[#F5EFE6] animate-pulse flex items-center justify-center">
          <div className="w-5 h-5 border-2 border-[#C85A17]/30 border-t-[#C85A17] rounded-full animate-spin" />
        </div>
      )}
      <img
        src={src}
        alt={alt}
        className={`${className} ${isLoading ? 'opacity-0' : 'opacity-100'} transition-opacity duration-300`}
        referrerPolicy="no-referrer"
        loading="lazy"
        onLoad={() => setIsLoading(false)}
        onError={() => {
          setIsLoading(false);
          setHasError(true);
        }}
        {...props}
      />
    </div>
  );
};
