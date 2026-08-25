import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Building, 
  MapPin, 
  Search, 
  User as UserIcon, 
  Heart, 
  Luggage, 
  LogOut, 
  Menu, 
  X, 
  PlusCircle, 
  Sparkles, 
  ShieldCheck,
  Compass,
  MessageSquare,
  Building2,
  ShieldAlert,
  ListFilter
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStays } from '../context/StayContext';
import { Logo } from './Logo';

interface NavbarProps {
  onOpenSearch?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenSearch }) => {
  const { user, isAuthenticated, logout, openAuthModal } = useAuth();
  const { wishlistIds, selectedCity, setSelectedCity } = useStays();
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path: string) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };

  const isHost = Boolean(user && (user.role === 'host' || user.isHost));
  const isAdmin = Boolean(user && user.role === 'admin');

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#EFE8DE] shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-2 sm:gap-4">
          
          {/* Logo & Brand Identity - Official Primary Logo */}
          <Link 
            to="/" 
            id="brand-logo-link"
            className="flex items-center group shrink-0 transition-opacity hover:opacity-90 py-1 mr-2 sm:mr-4 pr-1"
          >
            <Logo
              variant="primary"
              className="h-[38px] w-[145px] sm:h-[44px] sm:w-[175px] lg:h-[52px] lg:w-[210px] object-contain shrink-0"
              alt="KumbhNivas — Nashik Simhastha Kumbh 2027"
            />
          </Link>

          {/* Center Search Trigger (Desktop & Tablet) */}
          <div className="hidden md:flex items-center">
            <button
              id="navbar-search-trigger"
              onClick={onOpenSearch ? onOpenSearch : () => navigate('/explore')}
              className="flex items-center gap-3 py-2 px-4 bg-white border border-[#E7DFC6]/80 rounded-full shadow-xs hover:shadow-sm hover:border-[#C85A17]/40 transition-all text-left text-sm cursor-pointer"
            >
              <div className="flex items-center gap-1.5 font-medium text-[#1F2937]">
                <MapPin className="w-3.5 h-3.5 text-[#C85A17]" />
                <span>{selectedCity !== 'All' ? selectedCity : 'Any Kumbh Sector'}</span>
              </div>
              <span className="text-[#D6D3D1]">•</span>
              <span className="text-[#57534E] font-normal">Any Dates</span>
              <span className="text-[#D6D3D1]">•</span>
              <span className="text-[#78716C] font-normal">Guests</span>
              <div className="w-8 h-8 rounded-full bg-[#C85A17] text-white flex items-center justify-center ml-1">
                <Search className="w-4 h-4" />
              </div>
            </button>
          </div>

          {/* Desktop Navigation Links: Home, Explore, Map, Trips, Messages, Host */}
          <nav className="hidden lg:flex items-center gap-1.5">
            <Link
              to="/"
              id="nav-link-home"
              className={`px-3.5 py-2 rounded-full text-sm font-medium transition-colors ${
                isActive('/') ? 'text-[#C85A17] bg-[#FAF3EA] font-semibold' : 'text-[#44403C] hover:text-[#1F2937] hover:bg-[#F5EFE6]'
              }`}
            >
              Home
            </Link>

            <Link
              to="/explore"
              id="nav-link-explore"
              className={`px-3.5 py-2 rounded-full text-sm font-medium transition-colors ${
                isActive('/explore') ? 'text-[#C85A17] bg-[#FAF3EA] font-semibold' : 'text-[#44403C] hover:text-[#1F2937] hover:bg-[#F5EFE6]'
              }`}
            >
              Explore
            </Link>

            <Link
              to="/map"
              id="nav-link-map"
              className={`px-3.5 py-2 rounded-full text-sm font-medium transition-colors ${
                isActive('/map') ? 'text-[#C85A17] bg-[#FAF3EA] font-semibold' : 'text-[#44403C] hover:text-[#1F2937] hover:bg-[#F5EFE6]'
              }`}
            >
              Map
            </Link>

            <Link
              to="/trips"
              id="nav-link-trips"
              className={`px-3.5 py-2 rounded-full text-sm font-medium transition-colors ${
                isActive('/trips') ? 'text-[#C85A17] bg-[#FAF3EA] font-semibold' : 'text-[#44403C] hover:text-[#1F2937] hover:bg-[#F5EFE6]'
              }`}
            >
              Trips
            </Link>

            <Link
              to="/messages"
              id="nav-link-messages"
              className={`px-3.5 py-2 rounded-full text-sm font-medium transition-colors ${
                isActive('/messages') ? 'text-[#C85A17] bg-[#FAF3EA] font-semibold' : 'text-[#44403C] hover:text-[#1F2937] hover:bg-[#F5EFE6]'
              }`}
            >
              Messages
            </Link>
          </nav>

          {/* Right Action: Host button & User Profile Menu */}
          <div className="flex items-center gap-2">
            <button
              id="btn-become-host"
              onClick={() => {
                if (!isAuthenticated) {
                  openAuthModal('login', 'Sign in to access the KumbhNivas Host Portal');
                } else {
                  navigate('/host');
                }
              }}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#7C2D12] bg-[#FDF4E7] border border-[#F6D8A8] rounded-full hover:bg-[#FBE9CE] transition-colors cursor-pointer"
            >
              <Building className="w-3.5 h-3.5 text-[#C85A17]" />
              <span>{isHost ? 'Host Dashboard' : 'Become a Host'}</span>
            </button>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                id="user-menu-button"
                onClick={() => setIsProfileDropdownOpen(prev => !prev)}
                className="flex items-center gap-2 p-1.5 pl-3 border border-[#E7DFC6] rounded-full bg-white hover:shadow-xs transition-all cursor-pointer"
                aria-label="User menu"
              >
                <Menu className="w-4 h-4 text-[#78716C]" />
                <div className="w-8 h-8 rounded-full bg-[#FAF3EA] border border-[#EADBC8] text-[#C85A17] flex items-center justify-center overflow-hidden font-semibold text-xs">
                  {isAuthenticated && user?.avatar ? (
                    <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <UserIcon className="w-4 h-4 text-[#78716C]" />
                  )}
                </div>
              </button>

              {/* Profile Dropdown Menu */}
              {isProfileDropdownOpen && (
                <div 
                  id="profile-dropdown-menu"
                  className="absolute right-0 mt-2 w-64 bg-white border border-[#EFE8DE] rounded-2xl shadow-lg py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
                >
                  {isAuthenticated && user ? (
                    <>
                      <div className="px-4 py-2.5 border-b border-[#F5EFE6]">
                        <p className="text-sm font-bold text-[#1F2937] leading-tight">{user.name}</p>
                        <p className="text-xs text-[#78716C] truncate mt-0.5">{user.email}</p>
                        <div className="flex items-center gap-1 mt-1 text-[11px]">
                          {isAdmin ? (
                            <span className="text-purple-700 font-bold flex items-center gap-1">
                              <ShieldCheck className="w-3 h-3" />
                              <span>Administrator</span>
                            </span>
                          ) : isHost ? (
                            <span className="text-amber-700 font-bold flex items-center gap-1">
                              <Building className="w-3 h-3" />
                              <span>Nashik Host</span>
                            </span>
                          ) : (
                            <span className="text-[#15803D] font-bold flex items-center gap-1">
                              <ShieldCheck className="w-3 h-3" />
                              <span>Verified Pilgrim Member</span>
                            </span>
                          )}
                        </div>
                      </div>

                      {isHost ? (
                        /* Approved Host Menu */
                        <div className="py-1">
                          <Link
                            to="/host"
                            onClick={() => setIsProfileDropdownOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2 text-sm font-bold text-[#7C2D12] hover:bg-[#FDF4E7]"
                          >
                            <Building className="w-4 h-4 text-[#C85A17]" />
                            <span>Host Dashboard</span>
                          </Link>
                          <Link
                            to="/host/listings"
                            onClick={() => setIsProfileDropdownOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#44403C] hover:bg-[#FAF3EA]"
                          >
                            <ListFilter className="w-4 h-4 text-[#78716C]" />
                            <span>My Listings</span>
                          </Link>
                          <Link
                            to="/host/new"
                            onClick={() => setIsProfileDropdownOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#44403C] hover:bg-[#FAF3EA]"
                          >
                            <PlusCircle className="w-4 h-4 text-[#78716C]" />
                            <span>Add New Stay</span>
                          </Link>
                          <Link
                            to="/messages"
                            onClick={() => setIsProfileDropdownOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#44403C] hover:bg-[#FAF3EA]"
                          >
                            <MessageSquare className="w-4 h-4 text-[#78716C]" />
                            <span>Messages with Guests</span>
                          </Link>
                          <Link
                            to="/profile"
                            onClick={() => setIsProfileDropdownOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#44403C] hover:bg-[#FAF3EA]"
                          >
                            <UserIcon className="w-4 h-4 text-[#78716C]" />
                            <span>My Profile & Settings</span>
                          </Link>
                        </div>
                      ) : (
                        /* Guest Menu */
                        <>
                          <div className="py-1">
                            <Link
                              to="/profile"
                              onClick={() => setIsProfileDropdownOpen(false)}
                              className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#44403C] hover:bg-[#FAF3EA] hover:text-[#C85A17]"
                            >
                              <UserIcon className="w-4 h-4" />
                              <span>My Profile & ID</span>
                            </Link>
                            <Link
                              to="/trips"
                              onClick={() => setIsProfileDropdownOpen(false)}
                              className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#44403C] hover:bg-[#FAF3EA] hover:text-[#C85A17]"
                            >
                              <Luggage className="w-4 h-4" />
                              <span>My Stay Bookings</span>
                            </Link>
                            <Link
                              to="/wishlist"
                              onClick={() => setIsProfileDropdownOpen(false)}
                              className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#44403C] hover:bg-[#FAF3EA] hover:text-[#C85A17]"
                            >
                              <Heart className="w-4 h-4" />
                              <span>Saved Wishlist ({wishlistIds.length})</span>
                            </Link>
                            <Link
                              to="/messages"
                              onClick={() => setIsProfileDropdownOpen(false)}
                              className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#44403C] hover:bg-[#FAF3EA] hover:text-[#C85A17]"
                            >
                              <MessageSquare className="w-4 h-4" />
                              <span>Messages with Hosts</span>
                            </Link>
                          </div>
                          <div className="border-t border-[#F5EFE6] py-1 bg-[#FCFAF7]">
                            <Link
                              to="/host"
                              onClick={() => setIsProfileDropdownOpen(false)}
                              className="flex items-center gap-2.5 px-4 py-2 text-sm font-semibold text-[#7C2D12] hover:bg-[#FDF4E7]"
                            >
                              <Building className="w-4 h-4 text-[#C85A17]" />
                              <span>Become a Host</span>
                            </Link>
                          </div>
                        </>
                      )}

                      <div className="border-t border-[#F5EFE6] pt-1">
                        <button
                          id="btn-logout"
                          onClick={() => {
                            logout();
                            setIsProfileDropdownOpen(false);
                          }}
                          className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-[#DC2626] hover:bg-[#FEF2F2] text-left cursor-pointer"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Log out</span>
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="px-4 py-2">
                        <p className="text-xs font-semibold text-[#78716C] uppercase tracking-wider">Welcome to KumbhNivas</p>
                      </div>
                      <div className="py-1">
                        <button
                          id="btn-nav-login"
                          onClick={() => {
                            openAuthModal('login');
                            setIsProfileDropdownOpen(false);
                          }}
                          className="w-full flex items-center gap-2.5 px-4 py-2 text-sm font-semibold text-[#1F2937] hover:bg-[#FAF3EA] text-left cursor-pointer"
                        >
                          <span>Log in</span>
                        </button>
                        <button
                          id="btn-nav-signup"
                          onClick={() => {
                            openAuthModal('signup');
                            setIsProfileDropdownOpen(false);
                          }}
                          className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-[#44403C] hover:bg-[#FAF3EA] text-left cursor-pointer"
                        >
                          <span>Sign up</span>
                        </button>
                      </div>
                      <div className="border-t border-[#F5EFE6] pt-1">
                        <button
                          onClick={() => {
                            openAuthModal('login', 'Log in or sign up to access the KumbhNivas Host Portal');
                            setIsProfileDropdownOpen(false);
                          }}
                          className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-[#7C2D12] hover:bg-[#FDF4E7] text-left font-medium cursor-pointer"
                        >
                          <Building className="w-4 h-4 text-[#C85A17]" />
                          <span>Become a Host</span>
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

          </div>

        </div>
      </div>
    </header>
  );
};
