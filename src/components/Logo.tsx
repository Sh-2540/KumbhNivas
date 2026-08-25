import React from 'react';
import primaryLogo from '../assets/kumbhnivas-logo-primary.svg';
import iconLogo from '../assets/kumbhnivas-icon.svg';
import stackedLogo from '../assets/kumbhnivas-logo-stacked.svg';
import darkLogo from '../assets/kumbhnivas-logo-dark.svg';
import monoLogo from '../assets/kumbhnivas-logo-monochrome.svg';
import faviconLogo from '../assets/kumbhnivas-favicon.svg';

export { primaryLogo, iconLogo, stackedLogo, darkLogo, monoLogo, faviconLogo };

export type LogoVariant = 'primary' | 'stacked' | 'icon' | 'dark' | 'monochrome';

interface LogoProps {
  variant?: LogoVariant;
  className?: string;
  alt?: string;
  id?: string;
}

export const Logo: React.FC<LogoProps> = ({
  variant = 'primary',
  className = '',
  alt = 'KumbhNivas — Nashik Simhastha Kumbh Stays',
  id
}) => {
  const getSrc = () => {
    switch (variant) {
      case 'icon':
        return iconLogo;
      case 'stacked':
        return stackedLogo;
      case 'dark':
        return darkLogo;
      case 'monochrome':
        return monoLogo;
      case 'primary':
      default:
        return primaryLogo;
    }
  };

  const getDefaultClasses = () => {
    switch (variant) {
      case 'icon':
        return 'h-9 w-auto object-contain';
      case 'stacked':
        return 'h-20 sm:h-24 w-auto object-contain';
      case 'dark':
        return 'h-[38px] sm:h-[44px] lg:h-[50px] w-auto object-contain';
      case 'monochrome':
        return 'h-[36px] sm:h-[40px] lg:h-[46px] w-auto object-contain';
      case 'primary':
      default:
        // Responsive specification: Mobile ~36px, Tablet ~44px, Desktop 48-56px
        return 'h-[36px] sm:h-[44px] lg:h-[50px] w-auto object-contain max-w-full';
    }
  };

  return (
    <img
      id={id}
      src={getSrc()}
      alt={alt}
      className={`${getDefaultClasses()} ${className}`}
      loading="eager"
      decoding="async"
    />
  );
};
