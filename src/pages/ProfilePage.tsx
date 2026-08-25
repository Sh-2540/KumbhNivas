import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  User as UserIcon, 
  ShieldCheck, 
  Phone, 
  Mail, 
  MapPin, 
  Sparkles, 
  LogOut, 
  Home, 
  Heart, 
  Luggage, 
  LifeBuoy, 
  AlertCircle, 
  CheckCircle, 
  ChevronRight,
  PlusCircle,
  Building2,
  ShieldAlert,
  ListFilter,
  Users,
  Clock,
  XCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStays } from '../context/StayContext';
import { api } from '../services/api';
import { HostApplication } from '../types';
import { BecomeHostModal } from '../components/BecomeHostModal';
import { Logo } from '../components/Logo';

export const ProfilePage: React.FC = () => {
  const { user, isAuthenticated, logout, openAuthModal, login } = useAuth();
  const { wishlistIds } = useStays();
  const navigate = useNavigate();

  const [emergencyPhone, setEmergencyPhone] = useState('+91 98111 22233');
  const [isSavedAlert, setIsSavedAlert] = useState(false);
  const [isSwitchingRole, setIsSwitchingRole] = useState(false);
  const [isBecomeHostModalOpen, setIsBecomeHostModalOpen] = useState(false);
  const [myHostApplication, setMyHostApplication] = useState<HostApplication | null>(null);
  const [isLoadingAppStatus, setIsLoadingAppStatus] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user) {
      setIsLoadingAppStatus(true);
      api.getHostApplicationStatus()
        .then(res => {
          if (res.success && res.application) {
            setMyHostApplication(res.application);
          } else {
            setMyHostApplication(null);
          }
        })
        .catch(err => console.error('Failed to load host application status', err))
        .finally(() => setIsLoadingAppStatus(false));
    }
  }, [isAuthenticated, user]);

  if (!isAuthenticated || !user) {
    return (
      <div id="profile-unauth-view" className="min-h-screen py-20 px-4 text-center bg-[#FCFAF7]">
        <div className="max-w-md mx-auto bg-white border border-[#EFE8DE] rounded-3xl p-8 shadow-sm space-y-4">
          <Logo
            variant="stacked"
            className="h-20 w-auto object-contain mx-auto"
            alt="KumbhNivas Profile"
          />
          <h2 className="font-heading font-bold text-xl text-[#1F2937]">Log in to view your profile</h2>
          <p className="text-xs text-[#78716C]">
            Access your verified pilgrim credentials, manage active stays, and connect with Kumbh hosts.
          </p>
          <button
            onClick={() => openAuthModal('login')}
            className="w-full py-3 bg-[#C85A17] hover:bg-[#B34D10] text-white rounded-full text-xs font-bold shadow-xs cursor-pointer"
          >
            Log in to KumbhNivas
          </button>
        </div>
      </div>
    );
  }

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavedAlert(true);
    setTimeout(() => setIsSavedAlert(false), 2000);
  };

  const handleQuickSwitch = async (email: string) => {
    setIsSwitchingRole(true);
    try {
      await login(email, 'kumbh2027');
    } catch (err) {
      console.error(err);
    } finally {
      setIsSwitchingRole(false);
    }
  };

  const isHost = user.role === 'host' || user.isHost;
  const isAdmin = user.role === 'admin';

  return (
    <div id="profile-page" className="min-h-screen pb-24 lg:pb-12 bg-[#FCFAF7]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        
        {/* Profile Card */}
        <div className="bg-white border border-[#EFE8DE] rounded-3xl p-6 sm:p-8 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <img
              src={user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'}
              alt={user.name}
              className="w-20 h-20 rounded-full object-cover border-4 border-[#FAF3EA]"
              referrerPolicy="no-referrer"
            />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-heading font-bold text-xl sm:text-2xl text-[#1F2937]">{user.name}</h1>
                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                  isAdmin 
                    ? 'bg-purple-100 text-purple-800'
                    : isHost
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-[#DCFCE7] text-[#15803D]'
                }`}>
                  <ShieldCheck className="w-3 h-3" />
                  {isAdmin ? 'Trust Administrator' : isHost ? 'Nashik Host' : 'Verified Yatri'}
                </span>
              </div>
              <p className="text-xs text-[#78716C] mt-0.5">{user.email}</p>
              <p className="text-xs text-[#78716C] mt-0.5">{user.phone || '+91 98234 56789'}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {isHost ? (
              <Link
                id="btn-profile-host-dash"
                to="/host"
                className="flex-1 sm:flex-none text-center px-4 py-2.5 bg-[#FAF3EA] border border-[#F6D8A8] text-[#7C2D12] rounded-full text-xs font-bold hover:bg-[#FBE9CE] transition-colors"
              >
                Host Dashboard
              </Link>
            ) : (
              <button
                id="btn-profile-become-host"
                onClick={() => setIsBecomeHostModalOpen(true)}
                className="flex-1 sm:flex-none text-center px-4 py-2.5 bg-[#FAF3EA] border border-[#F6D8A8] text-[#7C2D12] rounded-full text-xs font-bold hover:bg-[#FBE9CE] transition-colors cursor-pointer"
              >
                Become a Host
              </button>
            )}
            <button
              id="btn-profile-logout"
              onClick={logout}
              className="p-2.5 rounded-full border border-[#E7DFC6] hover:bg-[#FEF2F2] text-[#DC2626] transition-colors cursor-pointer"
              title="Log out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Host Application Status Notification Banner (if any application submitted) */}
        {myHostApplication && !isHost && (
          <div className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs ${
            myHostApplication.status === 'pending'
              ? 'bg-amber-50 border-amber-200 text-amber-900'
              : myHostApplication.status === 'rejected'
              ? 'bg-red-50 border-red-200 text-red-900'
              : 'bg-emerald-50 border-emerald-200 text-emerald-900'
          }`}>
            <div className="flex items-start sm:items-center gap-2.5">
              {myHostApplication.status === 'pending' ? (
                <Clock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5 sm:mt-0" />
              ) : myHostApplication.status === 'rejected' ? (
                <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5 sm:mt-0" />
              ) : (
                <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5 sm:mt-0" />
              )}
              <div>
                <p className="font-bold text-sm">
                  {myHostApplication.status === 'pending' && 'Host Application Under Review'}
                  {myHostApplication.status === 'rejected' && 'Host Application Update'}
                  {myHostApplication.status === 'approved' && 'Host Application Approved!'}
                </p>
                <p className="text-xs opacity-90 mt-0.5">
                  {myHostApplication.status === 'pending' && 'Your host application has been submitted and is currently pending verification by our administration team.'}
                  {myHostApplication.status === 'rejected' && (myHostApplication.rejectionReason ? `Reason: ${myHostApplication.rejectionReason}` : 'Application was not approved. You can submit a new application with updated info.')}
                  {myHostApplication.status === 'approved' && 'Congratulations! You are now an approved host on KumbhNivas.'}
                </p>
              </div>
            </div>

            {myHostApplication.status === 'rejected' && (
              <button
                onClick={() => setIsBecomeHostModalOpen(true)}
                className="px-3.5 py-1.5 bg-red-700 text-white rounded-full font-bold text-xs hover:bg-red-800 transition-colors whitespace-nowrap self-start sm:self-auto cursor-pointer"
              >
                Re-apply for Host
              </button>
            )}
          </div>
        )}

        {/* Demo Persona Switcher (Convenient for review) */}
        <div className="p-4 bg-white border border-[#EFE8DE] rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-[#57534E]">
            <Users className="w-4 h-4 text-[#C85A17]" />
            <span className="font-bold text-[#1F2937]">Demo Profiles:</span>
            <span className="text-[#78716C]">Switch roles instantly to test features:</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleQuickSwitch('shrutikadawange07@gmail.com')}
              disabled={isSwitchingRole}
              className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                user.email === 'shrutikadawange07@gmail.com'
                  ? 'bg-[#C85A17] text-white border-[#C85A17]'
                  : 'bg-[#FAF6F0] text-[#57534E] border-[#EFE8DE] hover:bg-[#F3ECE0]'
              }`}
            >
              Guest Account (Shrutika)
            </button>
            <button
              onClick={() => handleQuickSwitch('narayan.joshi@kumbhnivas.in')}
              disabled={isSwitchingRole}
              className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                user.email === 'narayan.joshi@kumbhnivas.in'
                  ? 'bg-[#C85A17] text-white border-[#C85A17]'
                  : 'bg-[#FAF6F0] text-[#57534E] border-[#EFE8DE] hover:bg-[#F3ECE0]'
              }`}
            >
              Host Account (Pandit Narayan)
            </button>
          </div>
        </div>

        {/* Quick Links Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Link to="/trips" className="bg-white border border-[#EFE8DE] rounded-2xl p-4 text-center hover:border-[#C85A17] transition-colors">
            <Luggage className="w-5 h-5 text-[#C85A17] mx-auto mb-1" />
            <p className="text-xs font-bold text-[#1F2937]">My Bookings</p>
            <p className="text-[10px] text-[#78716C]">Active & past stays</p>
          </Link>

          <Link to="/wishlist" className="bg-white border border-[#EFE8DE] rounded-2xl p-4 text-center hover:border-[#C85A17] transition-colors">
            <Heart className="w-5 h-5 text-[#DC2626] mx-auto mb-1" />
            <p className="text-xs font-bold text-[#1F2937]">Saved ({wishlistIds.length})</p>
            <p className="text-[10px] text-[#78716C]">Favorite accommodations</p>
          </Link>

          <Link to="/host/listings" className="bg-white border border-[#EFE8DE] rounded-2xl p-4 text-center hover:border-[#C85A17] transition-colors">
            <ListFilter className="w-5 h-5 text-amber-600 mx-auto mb-1" />
            <p className="text-xs font-bold text-[#1F2937]">My Listings</p>
            <p className="text-[10px] text-[#78716C]">Owned properties</p>
          </Link>

          <Link to="/messages" className="bg-white border border-[#EFE8DE] rounded-2xl p-4 text-center hover:border-[#C85A17] transition-colors">
            <Sparkles className="w-5 h-5 text-[#F59E0B] mx-auto mb-1" />
            <p className="text-xs font-bold text-[#1F2937]">Messages</p>
            <p className="text-[10px] text-[#78716C]">Inquiries & chat</p>
          </Link>
        </div>

        {/* Emergency & Mela Helpline Settings */}
        <div className="bg-white border border-[#EFE8DE] rounded-3xl p-6 space-y-4 shadow-xs">
          <div className="flex items-center gap-2">
            <LifeBuoy className="w-5 h-5 text-[#C85A17]" />
            <h2 className="font-heading font-bold text-base text-[#1F2937]">Kumbh Pilgrim Safety & Emergency Contacts</h2>
          </div>

          <form onSubmit={handleSaveSettings} className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-[#57534E] mb-1">Emergency Next-of-Kin Phone</label>
              <input
                type="tel"
                value={emergencyPhone}
                onChange={(e) => setEmergencyPhone(e.target.value)}
                className="w-full sm:w-80 p-2.5 bg-[#FAF6F0] border border-[#EFE8DE] rounded-xl text-xs text-[#1F2937] outline-none"
              />
            </div>

            <div className="flex items-center gap-3 pt-1">
              <button
                type="submit"
                className="px-4 py-2 bg-[#1F2937] hover:bg-black text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer"
              >
                Save Emergency Contact
              </button>
              {isSavedAlert && (
                <span className="text-xs text-[#15803D] font-bold flex items-center gap-1">
                  <CheckCircle className="w-3.5 h-3.5" /> Saved!
                </span>
              )}
            </div>
          </form>

          {/* Quick Helplines */}
          <div className="pt-4 border-t border-[#F5EFE6] grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3 bg-[#FAF6F0] rounded-xl border border-[#EFE8DE]">
              <span className="font-bold text-[#1F2937]">Kumbh Mela Control Room</span>
              <p className="text-[#C85A17] font-bold text-sm mt-0.5">1920 / 112</p>
            </div>
            <div className="p-3 bg-[#FAF6F0] rounded-xl border border-[#EFE8DE]">
              <span className="font-bold text-[#1F2937]">KumbhNivas 24/7 Pilgrim Seva</span>
              <p className="text-[#C85A17] font-bold text-sm mt-0.5">1800-KUMBH-STAY</p>
            </div>
          </div>
        </div>

        {/* Host Your Property Banner */}
        <div className="bg-gradient-to-r from-[#FAF3EA] to-[#FDF8F3] border border-[#F3EDE4] rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center sm:text-left">
            <h3 className="font-heading font-bold text-lg text-[#1F2937]">Earn by hosting Kumbh Yatris</h3>
            <p className="text-xs text-[#78716C]">
              List your spare room, apartment, guest house, or riverside cottage and welcome devotees.
            </p>
          </div>

          {isHost ? (
            <Link
              to="/host/new"
              className="px-5 py-3 bg-[#C85A17] hover:bg-[#B34D10] text-white rounded-full text-xs font-bold shadow-xs whitespace-nowrap flex items-center gap-1.5"
            >
              <PlusCircle className="w-4 h-4" />
              <span>List Your Stay</span>
            </Link>
          ) : (
            <button
              onClick={() => setIsBecomeHostModalOpen(true)}
              className="px-5 py-3 bg-[#C85A17] hover:bg-[#B34D10] text-white rounded-full text-xs font-bold shadow-xs whitespace-nowrap flex items-center gap-1.5 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Apply to Become a Host</span>
            </button>
          )}
        </div>

      </div>

      {/* Become a Host Modal */}
      <BecomeHostModal
        isOpen={isBecomeHostModalOpen}
        onClose={() => setIsBecomeHostModalOpen(false)}
        initialName={user.name}
        initialEmail={user.email}
        initialPhone={user.phone}
        onApplicationSubmitted={(app) => {
          setMyHostApplication(app);
        }}
      />
    </div>
  );
};
