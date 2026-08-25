import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Compass, MapPin, Luggage, User as UserIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const MobileBottomNav: React.FC = () => {
  const location = useLocation();
  const { isAuthenticated } = useAuth();

  const navItems = [
    { label: 'Home', path: '/', icon: Home, id: 'mob-nav-home' },
    { label: 'Explore', path: '/explore', icon: Compass, id: 'mob-nav-explore' },
    { label: 'Map', path: '/map', icon: MapPin, id: 'mob-nav-map' },
    { label: 'Trips', path: '/trips', icon: Luggage, id: 'mob-nav-trips' },
    { label: 'Profile', path: '/profile', icon: UserIcon, id: 'mob-nav-profile' },
  ];

  return (
    <nav
      id="mobile-bottom-nav"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-lg border-t border-[#EFE8DE] pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_10px_rgba(0,0,0,0.04)]"
    >
      <div className="grid grid-cols-5 h-15 max-w-md mx-auto items-center px-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;

          return (
            <Link
              key={item.path}
              id={item.id}
              to={item.path}
              className={`flex flex-col items-center justify-center py-1 relative transition-colors ${
                isActive ? 'text-[#C85A17]' : 'text-[#78716C] hover:text-[#44403C]'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5px]' : 'stroke-2'}`} />
              </div>
              <span className={`text-[11px] mt-1 font-medium leading-none ${isActive ? 'font-semibold text-[#C85A17]' : ''}`}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

