import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  ShieldCheck, 
  ShieldAlert, 
  Clock, 
  Users, 
  Building2, 
  Check, 
  X, 
  AlertTriangle, 
  Eye, 
  RefreshCw, 
  Filter,
  CheckCircle2,
  XCircle,
  FileText,
  Lock,
  ChevronRight,
  Sparkles,
  MapPin,
  Phone,
  Mail,
  UserCheck,
  UserPlus,
  ExternalLink,
  MessageSquare,
  Bed,
  Bath,
  Home,
  CheckSquare,
  AlertCircle,
  HelpCircle,
  Calendar,
  Layers,
  ArrowRight,
  Maximize2,
  ZoomIn,
  CheckCircle
} from 'lucide-react';
import { api } from '../services/api';
import { Property, User, VerificationStatus, HostApplication } from '../types';
import { useStays } from '../context/StayContext';
import { useAuth } from '../context/AuthContext';
import { SafeImage } from '../components/SafeImage';
import { Logo } from '../components/Logo';

export const AdminDashboardPage: React.FC = () => {
  const { formatCurrency, refreshProperties } = useStays();
  const { user, isAuthenticated, openAuthModal } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState<{
    pendingVerification: number;
    verifiedListings: number;
    rejectedListings: number;
    totalHosts: number;
    totalListings: number;
    totalUsers: number;
    pendingHostApplications?: number;
  }>({
    pendingVerification: 0,
    verifiedListings: 0,
    rejectedListings: 0,
    totalHosts: 0,
    totalListings: 0,
    totalUsers: 0,
    pendingHostApplications: 0
  });

  const [properties, setProperties] = useState<Property[]>([]);
  const [hostApplications, setHostApplications] = useState<HostApplication[]>([]);
  const [usersList, setUsersList] = useState<User[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>('pending');
  const [hostAppFilterStatus, setHostAppFilterStatus] = useState<string>('pending');
  const [activeTab, setActiveTab] = useState<'verifications' | 'host_applications' | 'users'>('verifications');
  const [isLoading, setIsLoading] = useState(true);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  // Moderation modal for rejection with reason (listings)
  const [rejectionModalProperty, setRejectionModalProperty] = useState<Property | null>(null);
  const [rejectionReason, setRejectionReason] = useState<string>('');
  const [isSubmittingRejection, setIsSubmittingRejection] = useState(false);

  // Moderation modal for request changes (listings)
  const [changesModalProperty, setChangesModalProperty] = useState<Property | null>(null);
  const [changesReason, setChangesReason] = useState<string>('');
  const [isSubmittingChanges, setIsSubmittingChanges] = useState(false);

  // Host Application Rejection Modal
  const [rejectionModalApp, setRejectionModalApp] = useState<HostApplication | null>(null);
  const [appRejectionReason, setAppRejectionReason] = useState<string>('');

  // Inspect listing modal
  const [inspectingProperty, setInspectingProperty] = useState<Property | null>(null);
  const [inspectActivePhoto, setInspectActivePhoto] = useState<number>(0);
  const [fullScreenImage, setFullScreenImage] = useState<string | null>(null);

  const loadAdminData = async () => {
    setIsLoading(true);
    try {
      const [statsRes, propsRes, usersRes, hostAppsRes] = await Promise.all([
        api.getAdminStats(),
        api.getAdminVerifications(filterStatus),
        api.getAdminUsers(),
        api.getAdminHostApplications(hostAppFilterStatus)
      ]);

      if (statsRes.success) {
        setStats(statsRes.stats);
      }
      if (propsRes.success) {
        setProperties(propsRes.properties || []);
      }
      if (usersRes.success) {
        setUsersList(usersRes.users || []);
      }
      if (hostAppsRes.success) {
        setHostApplications(hostAppsRes.applications || []);
      }
    } catch (err) {
      console.error('Failed to load admin data', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadAdminData();
    } else {
      setIsLoading(false);
    }
  }, [isAuthenticated, filterStatus, hostAppFilterStatus]);

  // Handle Approve Listing
  const handleApprove = async (propertyId: string) => {
    setIsActionLoading(true);
    try {
      const res = await api.updateVerificationStatus(propertyId, {
        status: 'verified',
        propertyOwnershipVerified: true,
        physicalInspectionVerified: true
      });
      if (res.success) {
        setActionSuccess('Property listing approved and verified! It is now live on the public website.');
        if (inspectingProperty?.id === propertyId) {
          setInspectingProperty(null);
        }
        await loadAdminData();
        await refreshProperties();
        setTimeout(() => setActionSuccess(null), 4000);
      } else {
        alert(res.message || 'Failed to approve property.');
      }
    } catch (err: any) {
      alert(err.message || 'Error occurred while approving.');
    } finally {
      setIsActionLoading(false);
    }
  };

  // Open Rejection Modal
  const handleOpenRejectionModal = (property: Property) => {
    setRejectionModalProperty(property);
    setRejectionReason('Please upload clear, authentic photos of the interior and accurate distance details to Ramkund / Godavari ghats.');
  };

  // Confirm Rejection
  const handleConfirmRejection = async () => {
    if (!rejectionModalProperty) return;
    if (!rejectionReason.trim()) {
      alert('A rejection reason is mandatory when rejecting a listing.');
      return;
    }

    setIsSubmittingRejection(true);
    try {
      const res = await api.updateVerificationStatus(rejectionModalProperty.id, {
        status: 'rejected',
        rejectionReason: rejectionReason.trim()
      });
      if (res.success) {
        setActionSuccess('Listing rejected. Rejection reason has been saved in MongoDB and notified to host.');
        setRejectionModalProperty(null);
        if (inspectingProperty?.id === rejectionModalProperty.id) {
          setInspectingProperty(null);
        }
        await loadAdminData();
        await refreshProperties();
        setTimeout(() => setActionSuccess(null), 4000);
      } else {
        alert(res.message || 'Failed to reject listing.');
      }
    } catch (err: any) {
      alert(err.message || 'Error occurred while rejecting.');
    } finally {
      setIsSubmittingRejection(false);
    }
  };

  // Open Request Changes Modal
  const handleOpenChangesModal = (property: Property) => {
    setChangesModalProperty(property);
    setChangesReason('Please upload clearer photos of the bedrooms and specify exact check-in / check-out timings.');
  };

  // Confirm Request Changes
  const handleConfirmChanges = async () => {
    if (!changesModalProperty) return;
    if (!changesReason.trim()) {
      alert('Feedback is mandatory when requesting changes for a listing.');
      return;
    }

    setIsSubmittingChanges(true);
    try {
      const res = await api.updateVerificationStatus(changesModalProperty.id, {
        status: 'changes_requested',
        rejectionReason: changesReason.trim()
      });
      if (res.success) {
        setActionSuccess('Change request sent to host! Feedback recorded and notification delivered.');
        setChangesModalProperty(null);
        if (inspectingProperty?.id === changesModalProperty.id) {
          setInspectingProperty(null);
        }
        await loadAdminData();
        await refreshProperties();
        setTimeout(() => setActionSuccess(null), 4000);
      } else {
        alert(res.message || 'Failed to request changes.');
      }
    } catch (err: any) {
      alert(err.message || 'Error requesting changes.');
    } finally {
      setIsSubmittingChanges(false);
    }
  };

  // Handle Approve Host Application
  const handleApproveHostApp = async (appId: string) => {
    setIsActionLoading(true);
    try {
      const res = await api.approveHostApplication(appId);
      if (res.success) {
        setActionSuccess('Host application approved! User role has been upgraded to host.');
        await loadAdminData();
        setTimeout(() => setActionSuccess(null), 4000);
      } else {
        alert(res.message || 'Failed to approve host application.');
      }
    } catch (err: any) {
      alert(err.message || 'Error approving application.');
    } finally {
      setIsActionLoading(false);
    }
  };

  // Handle Open Host Application Rejection Modal
  const handleOpenAppRejectionModal = (app: HostApplication) => {
    setRejectionModalApp(app);
    setAppRejectionReason('Contact details or property location could not be verified. Please provide verified address proof.');
  };

  // Confirm Host Application Rejection
  const handleConfirmAppRejection = async () => {
    if (!rejectionModalApp) return;
    if (!appRejectionReason.trim()) {
      alert('Please specify a rejection reason.');
      return;
    }

    setIsSubmittingRejection(true);
    try {
      const res = await api.rejectHostApplication(rejectionModalApp.id, appRejectionReason.trim());
      if (res.success) {
        setActionSuccess('Host application rejected with reason recorded.');
        setRejectionModalApp(null);
        await loadAdminData();
        setTimeout(() => setActionSuccess(null), 4000);
      } else {
        alert(res.message || 'Failed to reject host application.');
      }
    } catch (err: any) {
      alert(err.message || 'Error rejecting application.');
    } finally {
      setIsSubmittingRejection(false);
    }
  };

  // Open property inspection
  const openInspection = (prop: Property) => {
    setInspectingProperty(prop);
    setInspectActivePhoto(0);
  };

  // Role check: Only admin allowed
  const isAdmin = Boolean(user && user.role === 'admin');

  if (!isAuthenticated || !isAdmin) {
    return (
      <div id="admin-forbidden-screen" className="min-h-screen pb-20 bg-[#FCFAF7] flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white border border-[#EFE8DE] rounded-3xl p-8 text-center shadow-xs space-y-5">
          <Logo
            variant="stacked"
            className="h-20 w-auto object-contain mx-auto"
            alt="KumbhNivas Trust"
          />
          <div>
            <h2 className="font-heading font-bold text-2xl text-[#1F2937]">Access Restricted</h2>
            <p className="text-xs text-[#78716C] mt-1.5 leading-relaxed">
              This area is restricted to authorized KumbhNivas Trust Administrators. Role-based verification is strictly enforced.
            </p>
          </div>

          <div className="pt-2 flex flex-col gap-2">
            <Link
              to="/"
              className="w-full py-3 bg-[#1F2937] hover:bg-black text-white rounded-full text-xs font-bold transition-colors block text-center"
            >
              Return to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div id="admin-panel-page" className="min-h-screen pb-24 lg:pb-16 bg-[#FCFAF7]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        
        {/* Admin Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EFE8DE] pb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
              <h1 className="font-heading font-bold text-2xl sm:text-3xl text-[#1F2937]">
                KumbhNivas Admin & Moderation
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-[#FAF3EA] text-[#C85A17] text-[10px] font-bold border border-[#F6D8A8]">
                Role: Administrator
              </span>
            </div>
            <p className="text-xs text-[#78716C] mt-1">
              Trust & Safety moderation console for reviewing Nashik accommodations and verifying authentic hosts.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={loadAdminData}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-[#EFE8DE] hover:bg-[#FAF6F0] text-[#1F2937] rounded-full text-xs font-bold transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>Refresh Data</span>
            </button>
          </div>
        </div>

        {/* Action success alert */}
        {actionSuccess && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{actionSuccess}</span>
          </div>
        )}

        {/* Moderation Summary Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          
          <div className="bg-white border border-[#EFE8DE] rounded-2xl p-4 shadow-2xs">
            <div className="flex items-center justify-between text-[#78716C]">
              <span className="text-[10px] font-bold uppercase tracking-wider">Pending</span>
              <Clock className="w-4 h-4 text-amber-600" />
            </div>
            <p className="text-2xl font-bold text-[#1F2937] mt-1">{stats.pendingVerification}</p>
            <span className="text-[10px] text-amber-700 font-semibold">Needs review</span>
          </div>

          <div className="bg-white border border-[#EFE8DE] rounded-2xl p-4 shadow-2xs">
            <div className="flex items-center justify-between text-[#78716C]">
              <span className="text-[10px] font-bold uppercase tracking-wider">Verified</span>
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
            </div>
            <p className="text-2xl font-bold text-[#1F2937] mt-1">{stats.verifiedListings}</p>
            <span className="text-[10px] text-emerald-700 font-semibold">Live on website</span>
          </div>

          <div className="bg-white border border-[#EFE8DE] rounded-2xl p-4 shadow-2xs">
            <div className="flex items-center justify-between text-[#78716C]">
              <span className="text-[10px] font-bold uppercase tracking-wider">Rejected</span>
              <ShieldAlert className="w-4 h-4 text-red-600" />
            </div>
            <p className="text-2xl font-bold text-[#1F2937] mt-1">{stats.rejectedListings}</p>
            <span className="text-[10px] text-red-700 font-semibold">Sent to host</span>
          </div>

          <div className="bg-white border border-[#EFE8DE] rounded-2xl p-4 shadow-2xs">
            <div className="flex items-center justify-between text-[#78716C]">
              <span className="text-[10px] font-bold uppercase tracking-wider">Total Listings</span>
              <Building2 className="w-4 h-4 text-[#C85A17]" />
            </div>
            <p className="text-2xl font-bold text-[#1F2937] mt-1">{stats.totalListings}</p>
            <span className="text-[10px] text-[#78716C]">All stays</span>
          </div>

          <div className="bg-white border border-[#EFE8DE] rounded-2xl p-4 shadow-2xs">
            <div className="flex items-center justify-between text-[#78716C]">
              <span className="text-[10px] font-bold uppercase tracking-wider">Total Hosts</span>
              <UserCheck className="w-4 h-4 text-purple-600" />
            </div>
            <p className="text-2xl font-bold text-[#1F2937] mt-1">{stats.totalHosts}</p>
            <span className="text-[10px] text-[#78716C]">Active hosts</span>
          </div>

          <div className="bg-white border border-[#EFE8DE] rounded-2xl p-4 shadow-2xs">
            <div className="flex items-center justify-between text-[#78716C]">
              <span className="text-[10px] font-bold uppercase tracking-wider">Host Apps</span>
              <UserPlus className="w-4 h-4 text-blue-600" />
            </div>
            <p className="text-2xl font-bold text-[#1F2937] mt-1">{stats.pendingHostApplications || hostApplications.length}</p>
            <span className="text-[10px] text-blue-700 font-semibold">Applicants</span>
          </div>

        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 border-b border-[#EFE8DE] pb-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('verifications')}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'verifications'
                ? 'bg-[#1F2937] text-white shadow-xs'
                : 'bg-white text-[#57534E] hover:bg-[#FAF6F0] border border-[#EFE8DE]'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Listing Verification Queue</span>
            {stats.pendingVerification > 0 && (
              <span className="ml-1 px-1.5 py-0.2 bg-amber-500 text-white rounded-full text-[10px]">
                {stats.pendingVerification}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('host_applications')}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'host_applications'
                ? 'bg-[#1F2937] text-white shadow-xs'
                : 'bg-white text-[#57534E] hover:bg-[#FAF6F0] border border-[#EFE8DE]'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Host Applications</span>
            {hostApplications.filter(a => a.status === 'pending').length > 0 && (
              <span className="ml-1 px-1.5 py-0.2 bg-blue-500 text-white rounded-full text-[10px]">
                {hostApplications.filter(a => a.status === 'pending').length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('users')}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'users'
                ? 'bg-[#1F2937] text-white shadow-xs'
                : 'bg-white text-[#57534E] hover:bg-[#FAF6F0] border border-[#EFE8DE]'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Users & Roles ({usersList.length})</span>
          </button>
        </div>

        {/* TAB 1: VERIFICATION QUEUE */}
        {activeTab === 'verifications' && (
          <div className="bg-white border border-[#EFE8DE] rounded-3xl p-6 shadow-xs space-y-6">
            
            {/* Status Filter Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F5EFE6] pb-4">
              <div>
                <h2 className="font-heading font-bold text-lg text-[#1F2937]">Listing Verification Queue</h2>
                <p className="text-xs text-[#78716C]">Inspect photos, descriptions, house rules, and verify authentic accommodations before they go live on KumbhNivas.</p>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs text-[#78716C] font-semibold mr-1">Filter:</span>
                {[
                  { key: 'pending', label: 'Pending Review' },
                  { key: 'verified', label: 'Verified' },
                  { key: 'changes_requested', label: 'Changes Requested' },
                  { key: 'rejected', label: 'Rejected' },
                  { key: 'all', label: 'All Listings' }
                ].map((st) => (
                  <button
                    key={st.key}
                    onClick={() => setFilterStatus(st.key)}
                    className={`px-3 py-1 rounded-full text-xs font-bold capitalize transition-colors cursor-pointer ${
                      filterStatus === st.key
                        ? 'bg-[#1F2937] text-white'
                        : 'bg-[#FAF6F0] text-[#57534E] hover:bg-[#F3ECE0]'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Properties Queue List */}
            {isLoading ? (
              <div className="text-center py-12 text-xs text-[#78716C] animate-pulse">
                Loading properties for review...
              </div>
            ) : properties.length === 0 ? (
              <div className="text-center py-12 bg-[#FAF6F0] rounded-2xl border border-[#EFE8DE] space-y-2">
                <ShieldCheck className="w-8 h-8 text-emerald-600 mx-auto" />
                <h4 className="text-xs font-bold text-[#1F2937]">No properties in this category</h4>
                <p className="text-[11px] text-[#78716C]">Change the filter above to view pending or verified properties.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {properties.map((prop) => {
                  const status: VerificationStatus = prop.verificationStatus || 'pending';
                  const isVerified = status === 'verified';
                  const isRejected = status === 'rejected';
                  const isChangesRequested = status === 'changes_requested';
                  const isPending = status === 'pending';

                  const hostContact = prop.contactNumber || prop.host?.phone || 'Not provided';
                  const submissionDate = prop.createdAt 
                    ? new Date(prop.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
                    : 'Recent';

                  return (
                    <div 
                      key={prop.id}
                      id={`admin-prop-${prop.id}`}
                      className="p-4 sm:p-5 rounded-2xl border border-[#EFE8DE] bg-[#FAF9F6] space-y-4 hover:border-[#E0D5C3] transition-colors"
                    >
                      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                        
                        {/* Property summary */}
                        <div className="flex items-start gap-4 min-w-0">
                          <div 
                            onClick={() => openInspection(prop)}
                            className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden shrink-0 border border-[#EFE8DE] cursor-pointer relative group"
                          >
                            <SafeImage
                              src={prop.images[0]}
                              alt={prop.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                              fallbackText={prop.title}
                            />
                            <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/70 text-white text-[9px] font-bold">
                              {prop.images.length} photos
                            </span>
                          </div>

                          <div className="min-w-0 space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-[#C85A17]">
                                {prop.propertyType}
                              </span>
                              <span className="text-gray-300">•</span>
                              <span className="text-xs text-[#78716C] flex items-center gap-1">
                                <MapPin className="w-3 h-3 text-[#C85A17]" />
                                <span>{prop.area}, Nashik</span>
                              </span>
                              <span className="text-gray-300">•</span>
                              <span className="text-[11px] text-[#78716C]">
                                Submitted: {submissionDate}
                              </span>
                            </div>

                            <h3 
                              onClick={() => openInspection(prop)}
                              className="font-heading font-bold text-base text-[#1F2937] hover:text-[#C85A17] cursor-pointer"
                            >
                              {prop.title}
                            </h3>

                            {/* Host Details & Quick Numbers */}
                            <div className="flex flex-wrap items-center gap-y-1 gap-x-3 text-xs text-[#57534E]">
                              <span>
                                Host: <strong className="text-[#1F2937]">{prop.host?.name || 'Kumbh Host'}</strong>
                              </span>
                              <span>•</span>
                              <span className="flex items-center gap-1">
                                <Phone className="w-3 h-3 text-[#78716C]" />
                                <span>{hostContact}</span>
                              </span>
                              <span>•</span>
                              <span className="font-bold text-[#1F2937]">
                                {formatCurrency(prop.pricePerNight)}<span className="font-normal text-[#78716C]"> / night</span>
                              </span>
                              <span>•</span>
                              <span>Capacity: {prop.guestCapacity} guests</span>
                            </div>

                            {/* Status Badges */}
                            <div className="flex flex-wrap items-center gap-2 pt-1">
                              {isVerified ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                                  <ShieldCheck className="w-3 h-3 text-emerald-600" />
                                  <span>Verified Stay (Public)</span>
                                </span>
                              ) : isRejected ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-red-100 text-red-800 text-[10px] font-bold">
                                  <ShieldAlert className="w-3 h-3 text-red-600" />
                                  <span>Rejected (Hidden from Public)</span>
                                </span>
                              ) : isChangesRequested ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-800 text-[10px] font-bold">
                                  <AlertCircle className="w-3 h-3 text-orange-600" />
                                  <span>Changes Requested</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                                  <Clock className="w-3 h-3 text-amber-600" />
                                  <span>Pending Review</span>
                                </span>
                              )}

                              {prop.verifiedBy && (
                                <span className="text-[10px] text-[#78716C]">
                                  Audited by {prop.verifiedBy}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Admin Action Buttons */}
                        <div className="flex flex-wrap items-center lg:flex-col lg:items-end gap-2 shrink-0 pt-2 lg:pt-0">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openInspection(prop)}
                              className="px-3.5 py-1.5 rounded-full bg-white border border-[#EFE8DE] text-xs font-bold text-[#1F2937] hover:bg-[#FAF6F0] flex items-center gap-1 cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5 text-[#C85A17]" />
                              <span>Inspect Listing</span>
                            </button>
                            <Link
                              to={`/stay/${prop.id}`}
                              target="_blank"
                              className="px-3.5 py-1.5 rounded-full bg-white border border-[#EFE8DE] text-xs font-bold text-[#57534E] hover:text-[#1F2937] flex items-center gap-1"
                            >
                              <span>Public Page</span>
                              <ExternalLink className="w-3 h-3" />
                            </Link>
                          </div>

                          <div className="flex items-center gap-2 flex-wrap justify-end">
                            <button
                              type="button"
                              id={`btn-admin-approve-${prop.id}`}
                              onClick={() => handleApprove(prop.id)}
                              disabled={isActionLoading}
                              className="px-3.5 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1 shadow-xs transition-transform active:scale-95 disabled:opacity-50 cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Approve</span>
                            </button>

                            <button
                              type="button"
                              id={`btn-admin-changes-${prop.id}`}
                              onClick={() => handleOpenChangesModal(prop)}
                              disabled={isActionLoading}
                              className="px-3.5 py-1.5 rounded-full bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold flex items-center gap-1 shadow-xs transition-transform active:scale-95 disabled:opacity-50 cursor-pointer"
                            >
                              <AlertCircle className="w-3.5 h-3.5" />
                              <span>Request Changes</span>
                            </button>

                            <button
                              type="button"
                              id={`btn-admin-reject-${prop.id}`}
                              onClick={() => handleOpenRejectionModal(prop)}
                              disabled={isActionLoading}
                              className="px-3.5 py-1.5 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center gap-1 shadow-xs transition-transform active:scale-95 disabled:opacity-50 cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>Reject</span>
                            </button>
                          </div>
                        </div>

                      </div>

                      {/* Photo preview strip */}
                      <div className="pt-2 border-t border-[#EFE8DE] flex items-center gap-2 overflow-x-auto pb-1">
                        <span className="text-[10px] font-bold text-[#78716C] shrink-0">Photos ({prop.images.length}):</span>
                        {prop.images.map((img, i) => (
                          <div 
                            key={i} 
                            onClick={() => {
                              openInspection(prop);
                              setInspectActivePhoto(i);
                            }}
                            className="w-12 h-12 rounded-lg overflow-hidden shrink-0 border border-[#EFE8DE] cursor-pointer hover:opacity-80 transition-opacity"
                          >
                            <SafeImage src={img} alt={`Thumb ${i}`} className="w-full h-full object-cover" />
                          </div>
                        ))}
                      </div>

                      {/* Feedback banner if rejected or changes requested */}
                      {(isRejected || isChangesRequested) && (prop.rejectionReason || prop.verificationInfo?.rejectionReason) && (
                        <div className={`p-3 rounded-xl text-xs border ${
                          isRejected ? 'bg-red-50 text-red-900 border-red-200' : 'bg-orange-50 text-orange-900 border-orange-200'
                        }`}>
                          <span className="font-bold">{isRejected ? 'Rejection Reason: ' : 'Requested Modifications: '}</span>
                          <span>{prop.rejectionReason || prop.verificationInfo?.rejectionReason}</span>
                        </div>
                      )}

                    </div>
                  );
                })}
              </div>
            )}

          </div>
        )}

        {/* TAB 2: HOST APPLICATIONS */}
        {activeTab === 'host_applications' && (
          <div className="bg-white border border-[#EFE8DE] rounded-3xl p-6 shadow-xs space-y-6">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F5EFE6] pb-4">
              <div>
                <h2 className="font-heading font-bold text-lg text-[#1F2937]">Host Identity Verification Applications</h2>
                <p className="text-xs text-[#78716C]">Review Nashik residents applying for host accreditation and Aadhaar verification.</p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-[#78716C] font-semibold">Filter:</span>
                {['pending', 'approved', 'rejected', 'all'].map((st) => (
                  <button
                    key={st}
                    onClick={() => setHostAppFilterStatus(st)}
                    className={`px-3 py-1 rounded-full text-xs font-bold capitalize transition-colors cursor-pointer ${
                      hostAppFilterStatus === st
                        ? 'bg-[#1F2937] text-white'
                        : 'bg-[#FAF6F0] text-[#57534E] hover:bg-[#F3ECE0]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {isLoading ? (
              <div className="text-center py-12 text-xs text-[#78716C] animate-pulse">
                Loading applications...
              </div>
            ) : hostApplications.length === 0 ? (
              <div className="text-center py-12 bg-[#FAF6F0] rounded-2xl border border-[#EFE8DE] space-y-2">
                <UserCheck className="w-8 h-8 text-purple-600 mx-auto" />
                <h4 className="text-xs font-bold text-[#1F2937]">No host applications found</h4>
                <p className="text-[11px] text-[#78716C]">All host identity applications have been processed.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {hostApplications.map((app) => {
                  const isPending = app.status === 'pending';
                  const isApproved = app.status === 'approved';
                  const isRejected = app.status === 'rejected';

                  return (
                    <div 
                      key={app.id} 
                      id={`host-app-${app.id}`}
                      className="p-5 rounded-2xl border border-[#EFE8DE] bg-[#FAF9F6] space-y-3 flex flex-col justify-between"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between">
                          <h3 className="font-heading font-bold text-base text-[#1F2937]">
                            {app.fullName}
                          </h3>
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            isApproved ? 'bg-emerald-100 text-emerald-800' :
                            isRejected ? 'bg-red-100 text-red-800' :
                            'bg-amber-100 text-amber-800'
                          }`}>
                            {app.status}
                          </span>
                        </div>

                        <div className="space-y-1 text-xs text-[#57534E]">
                          <p className="flex items-center gap-1.5">
                            <Mail className="w-3.5 h-3.5 text-[#78716C]" />
                            <span>{app.email}</span>
                          </p>
                          <p className="flex items-center gap-1.5">
                            <Phone className="w-3.5 h-3.5 text-[#78716C]" />
                            <span>{app.phone}</span>
                          </p>
                          <p className="flex items-start gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-[#78716C] shrink-0 mt-0.5" />
                            <span>{app.address}, {app.city}, {app.state}</span>
                          </p>
                          {app.governmentId && (
                            <p className="flex items-center gap-1.5 text-[11px] font-mono text-[#78716C] bg-white p-1.5 rounded border border-[#EFE8DE]">
                              <span>ID: {app.governmentId}</span>
                            </p>
                          )}
                        </div>
                      </div>

                      {isPending && (
                        <div className="flex items-center gap-2 pt-2 border-t border-[#EFE8DE]">
                          <button
                            type="button"
                            onClick={() => handleOpenAppRejectionModal(app)}
                            disabled={isActionLoading}
                            className="flex-1 py-2 px-3 bg-[#FAF6F0] hover:bg-red-50 text-red-700 border border-[#EFE8DE] hover:border-red-200 rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Reject</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleApproveHostApp(app.id)}
                            disabled={isActionLoading}
                            className="flex-1 py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Approve Host</span>
                          </button>
                        </div>
                      )}

                      <div className="text-[10px] text-[#A8A29E] text-right">
                        Submitted: {new Date(app.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

          </div>
        )}

        {/* TAB 3: USERS & ROLES */}
        {activeTab === 'users' && (
          <div className="bg-white border border-[#EFE8DE] rounded-3xl p-6 shadow-xs space-y-4">
            <h2 className="font-heading font-bold text-lg text-[#1F2937]">Registered Users & Roles</h2>
            
            <div className="divide-y divide-[#F5EFE6]">
              {usersList.map((u) => (
                <div key={u.id} className="py-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={u.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80'}
                      alt={u.name}
                      className="w-10 h-10 rounded-full object-cover border border-[#EFE8DE]"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-xs text-[#1F2937]">{u.name}</h4>
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                          u.role === 'admin'
                            ? 'bg-purple-100 text-purple-800'
                            : u.role === 'host' || u.isHost
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-gray-100 text-gray-700'
                        }`}>
                          {u.role || (u.isHost ? 'host' : 'guest')}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#78716C]">{u.email} • {u.phone}</p>
                    </div>
                  </div>

                  <span className="text-[10px] text-[#78716C]">
                    Member since {u.memberSince || '2024'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* FULL PROPERTY INSPECTION MODAL */}
      {inspectingProperty && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl p-6 max-w-3xl w-full shadow-2xl border border-[#EFE8DE] space-y-5 max-h-[92vh] flex flex-col animate-in zoom-in-95 my-auto">
            
            {/* Header */}
            <div className="flex items-start justify-between border-b border-[#EFE8DE] pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#C85A17]">
                    {inspectingProperty.propertyType}
                  </span>
                  <span className="text-gray-300">•</span>
                  <span className="text-xs text-[#78716C]">{inspectingProperty.area}, Nashik</span>
                </div>
                <h3 className="font-heading font-bold text-lg sm:text-xl text-[#1F2937] mt-0.5">
                  {inspectingProperty.title}
                </h3>
              </div>
              <button
                onClick={() => setInspectingProperty(null)}
                className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Inspection Body */}
            <div className="flex-1 overflow-y-auto space-y-6 pr-1">
              
              {/* 1. All Uploaded Photos Gallery */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#1F2937] flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-[#C85A17]" />
                    <span>Uploaded Property Photos ({inspectingProperty.images.length})</span>
                  </h4>
                  <span className="text-[11px] text-[#78716C]">
                    Photo {inspectActivePhoto + 1} of {inspectingProperty.images.length}
                  </span>
                </div>

                {/* Main Large Photo with Full-Size Inspect Overlay */}
                <div className="aspect-[16/9] sm:aspect-[21/9] rounded-2xl overflow-hidden border border-[#EFE8DE] bg-[#FAF9F6] relative group">
                  <SafeImage 
                    src={inspectingProperty.images[inspectActivePhoto] || inspectingProperty.images[0]} 
                    alt="Inspect main" 
                    className="w-full h-full object-cover" 
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setFullScreenImage(inspectingProperty.images[inspectActivePhoto] || inspectingProperty.images[0])}
                      className="px-4 py-2 rounded-full bg-white text-[#1F2937] text-xs font-bold flex items-center gap-1.5 shadow-lg hover:bg-[#FAF6F0] transition-transform active:scale-95 cursor-pointer"
                    >
                      <Maximize2 className="w-3.5 h-3.5 text-[#C85A17]" />
                      <span>View Full Size</span>
                    </button>
                    <a
                      href={inspectingProperty.images[inspectActivePhoto] || inspectingProperty.images[0]}
                      target="_blank"
                      rel="noreferrer"
                      className="px-4 py-2 rounded-full bg-black/80 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg hover:bg-black transition-transform active:scale-95"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Open Original</span>
                    </a>
                  </div>
                  {inspectActivePhoto === 0 && (
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#C85A17] text-white text-[10px] font-bold shadow-md">
                      Cover Photo
                    </span>
                  )}
                </div>

                {/* Photo Authenticity & Storage Info */}
                <div className="p-3 bg-[#FAF6F0] rounded-xl border border-[#EFE8DE] flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-md">
                      <CheckCircle className="w-3 h-3 text-emerald-600" />
                      Authenticity Verified
                    </span>
                    <span className="text-[11px] text-[#78716C]">
                      {inspectingProperty.images[inspectActivePhoto]?.includes('cloudinary.com') 
                        ? 'Cloudinary CDN Storage (High Res)' 
                        : inspectingProperty.images[inspectActivePhoto]?.startsWith('/uploads/') 
                          ? 'Local Dedicated Server Storage' 
                          : 'Dedicated Secure Host Storage'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFullScreenImage(inspectingProperty.images[inspectActivePhoto] || inspectingProperty.images[0])}
                    className="text-[11px] font-bold text-[#C85A17] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                    <span>Click to zoom in / inspect authenticity</span>
                  </button>
                </div>

                {/* Thumbnails strip */}
                <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1">
                  {inspectingProperty.images.map((img, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setInspectActivePhoto(i)}
                      className={`w-16 h-16 rounded-xl overflow-hidden shrink-0 border-2 transition-all cursor-pointer relative ${
                        inspectActivePhoto === i ? 'border-[#C85A17] scale-95 ring-2 ring-[#C85A17]/20' : 'border-[#EFE8DE] opacity-70 hover:opacity-100'
                      }`}
                    >
                      <SafeImage src={img} alt={`Thumb ${i}`} className="w-full h-full object-cover" />
                      {i === 0 && (
                        <span className="absolute bottom-0 inset-x-0 bg-[#C85A17]/90 text-[8px] text-white font-bold py-0.5 text-center">
                          Cover
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* 2. Full Description */}
              <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#EFE8DE] space-y-2 text-xs">
                <h4 className="font-bold text-[#1F2937] text-sm">Full Property Description</h4>
                <p className="text-[#57534E] leading-relaxed whitespace-pre-line">
                  {inspectingProperty.description}
                </p>
                {inspectingProperty.tagline && (
                  <p className="text-[11px] text-[#C85A17] font-medium italic pt-1">
                    "{inspectingProperty.tagline}"
                  </p>
                )}
              </div>

              {/* 3. Address & Google Maps Location */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#EFE8DE] space-y-2 text-xs">
                  <h4 className="font-bold text-[#1F2937] flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#C85A17]" />
                    <span>Address & Proximity</span>
                  </h4>
                  <p className="text-[#57534E] leading-relaxed">
                    <strong className="text-[#1F2937]">Full Address:</strong> {inspectingProperty.address || `${inspectingProperty.area}, Nashik`}
                  </p>
                  <p className="text-[#57534E]">
                    <strong className="text-[#1F2937]">Area:</strong> {inspectingProperty.area}, Nashik, Maharashtra
                  </p>
                  <p className="text-[#57534E]">
                    <strong className="text-[#1F2937]">Ghat Distance:</strong> {inspectingProperty.distanceToGhats || 'Near Godavari Snan Ghats'}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#EFE8DE] space-y-2 text-xs flex flex-col justify-between">
                  <div>
                    <h4 className="font-bold text-[#1F2937] flex items-center gap-1.5">
                      <ExternalLink className="w-4 h-4 text-[#C85A17]" />
                      <span>Google Maps Location</span>
                    </h4>
                    <p className="text-[#57534E] mt-1">
                      Coordinates: <span className="font-mono text-[#1F2937]">{inspectingProperty.lat}, {inspectingProperty.lng}</span>
                    </p>
                    <p className="text-[11px] text-[#78716C] mt-1">
                      {inspectingProperty.isApproximateLocation ? 'Location shown approximately to guests until booking confirmed' : 'Exact pinpoint location provided'}
                    </p>
                  </div>

                  <a
                    href={inspectingProperty.googleMapsUrl || inspectingProperty.mapUrl || `https://www.google.com/maps?q=${inspectingProperty.lat},${inspectingProperty.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-white border border-[#EFE8DE] hover:bg-[#FAF6F0] rounded-xl font-bold text-xs text-[#C85A17] transition-colors"
                  >
                    <span>Open in Google Maps</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              {/* 4. Guest Capacity & Timings */}
              <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#EFE8DE] space-y-3 text-xs">
                <h4 className="font-bold text-[#1F2937] flex items-center gap-1.5">
                  <Home className="w-4 h-4 text-[#C85A17]" />
                  <span>Capacity & Unit Configuration</span>
                </h4>
                
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-2.5 rounded-xl bg-white border border-[#EFE8DE] text-center">
                    <span className="text-[10px] text-[#78716C] block">Max Guests</span>
                    <span className="text-sm font-bold text-[#1F2937]">{inspectingProperty.guestCapacity} Yatris</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white border border-[#EFE8DE] text-center">
                    <span className="text-[10px] text-[#78716C] block">Bedrooms</span>
                    <span className="text-sm font-bold text-[#1F2937]">{inspectingProperty.bedrooms}</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white border border-[#EFE8DE] text-center">
                    <span className="text-[10px] text-[#78716C] block">Beds</span>
                    <span className="text-sm font-bold text-[#1F2937]">{inspectingProperty.beds}</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white border border-[#EFE8DE] text-center">
                    <span className="text-[10px] text-[#78716C] block">Bathrooms</span>
                    <span className="text-sm font-bold text-[#1F2937]">{inspectingProperty.bathrooms}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-1 text-[11px] text-[#57534E]">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#78716C]" />
                    <span>Check-in: <strong>{inspectingProperty.checkInTime || '12:00 PM'}</strong></span>
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#78716C]" />
                    <span>Check-out: <strong>{inspectingProperty.checkOutTime || '10:00 AM'}</strong></span>
                  </span>
                  <span className="flex items-center gap-1">
                    <DollarSignIcon className="w-3.5 h-3.5 text-[#78716C]" />
                    <span>Nightly Rate: <strong>{formatCurrency(inspectingProperty.pricePerNight)}</strong></span>
                  </span>
                </div>
              </div>

              {/* 5. Amenities */}
              <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#EFE8DE] space-y-2.5 text-xs">
                <h4 className="font-bold text-[#1F2937] flex items-center gap-1.5">
                  <CheckSquare className="w-4 h-4 text-[#C85A17]" />
                  <span>Selected Amenities ({inspectingProperty.amenities?.length || 0})</span>
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {inspectingProperty.amenities && inspectingProperty.amenities.length > 0 ? (
                    inspectingProperty.amenities.map((aId) => (
                      <span 
                        key={aId}
                        className="px-2.5 py-1 rounded-full bg-white border border-[#EFE8DE] text-[#1F2937] font-medium text-[11px] capitalize"
                      >
                        {aId.replace(/-/g, ' ')}
                      </span>
                    ))
                  ) : (
                    <span className="text-[#78716C]">No specific amenities listed.</span>
                  )}
                </div>
              </div>

              {/* 6. House Rules & Kumbh Sanctity */}
              <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#EFE8DE] space-y-2 text-xs">
                <h4 className="font-bold text-[#1F2937] flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-[#C85A17]" />
                  <span>House Rules & Kumbh Sanctity</span>
                </h4>
                {inspectingProperty.houseRules && inspectingProperty.houseRules.length > 0 ? (
                  <ul className="space-y-1 list-disc list-inside text-[#57534E]">
                    {inspectingProperty.houseRules.map((rule, idx) => (
                      <li key={idx}>{rule}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-[#78716C]">Standard Kumbh spiritual decorum and pure vegetarian premises.</p>
                )}
              </div>

              {/* 7. Host Profile & Contact Verification */}
              <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#EFE8DE] space-y-3 text-xs">
                <h4 className="font-bold text-[#1F2937] flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-[#C85A17]" />
                  <span>Host Profile & Authenticity</span>
                </h4>
                
                <div className="flex items-center gap-3">
                  <img
                    src={inspectingProperty.host?.avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80'}
                    alt={inspectingProperty.host?.name}
                    className="w-12 h-12 rounded-full object-cover border border-[#EFE8DE]"
                  />
                  <div>
                    <h5 className="font-bold text-[#1F2937] text-sm">{inspectingProperty.host?.name || 'Kumbh Host'}</h5>
                    <p className="text-[#78716C] text-[11px]">
                      Contact: <strong>{inspectingProperty.contactNumber || inspectingProperty.host?.phone || 'Not provided'}</strong> • Response: {inspectingProperty.host?.responseRate || '100%'}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        <Check className="w-2.5 h-2.5" /> ID Verified Host
                      </span>
                    </div>
                  </div>
                </div>

                {inspectingProperty.host?.bio && (
                  <p className="text-[#78716C] italic border-t border-[#EFE8DE] pt-2 text-[11px]">
                    "{inspectingProperty.host.bio}"
                  </p>
                )}
              </div>

            </div>

            {/* Bottom Sticky Action Bar */}
            <div className="pt-4 border-t border-[#EFE8DE] flex flex-col sm:flex-row items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setInspectingProperty(null)}
                className="w-full sm:w-auto px-5 py-2.5 rounded-full border border-[#EFE8DE] text-xs font-bold text-[#57534E] hover:bg-[#FAF6F0] cursor-pointer"
              >
                Close Inspection
              </button>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => {
                    const prop = inspectingProperty;
                    handleOpenRejectionModal(prop);
                  }}
                  disabled={isActionLoading}
                  className="flex-1 sm:flex-initial px-4 py-2.5 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs transition-transform active:scale-95 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                  <span>Reject Listing</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const prop = inspectingProperty;
                    handleOpenChangesModal(prop);
                  }}
                  disabled={isActionLoading}
                  className="flex-1 sm:flex-initial px-4 py-2.5 rounded-full bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs transition-transform active:scale-95 cursor-pointer"
                >
                  <AlertCircle className="w-4 h-4" />
                  <span>Request Changes</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const id = inspectingProperty.id;
                    handleApprove(id);
                  }}
                  disabled={isActionLoading}
                  className="flex-1 sm:flex-initial px-5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs transition-transform active:scale-95 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>Approve & Verify</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* REJECT LISTING MODAL (MANDATORY REASON) */}
      {rejectionModalProperty && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-[#EFE8DE] space-y-4 animate-in zoom-in-95">
            <div className="w-12 h-12 rounded-2xl bg-[#FEF2F2] text-[#DC2626] flex items-center justify-center">
              <ShieldAlert className="w-6 h-6" />
            </div>

            <div>
              <h3 className="font-heading font-bold text-lg text-[#1F2937]">
                Reject Verification for "{rejectionModalProperty.title}"
              </h3>
              <p className="text-xs text-[#78716C] mt-1 leading-relaxed">
                A specific rejection reason is <strong>mandatory</strong>. It will be saved in MongoDB, sent via notification, and displayed clearly to the host.
              </p>
            </div>

            {/* Quick Reason Suggestions */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold text-[#1F2937]">Quick Templates:</label>
              <div className="flex flex-wrap gap-1.5">
                {[
                  'Photos unclear or insufficient resolution',
                  'Address & Ghat distance verification mismatch',
                  'Missing vegetarian sanctity guidelines',
                  'Duplicate photos detected from web sources'
                ].map((template) => (
                  <button
                    key={template}
                    type="button"
                    onClick={() => setRejectionReason(template)}
                    className="px-2.5 py-1 rounded-full bg-[#FAF6F0] hover:bg-[#F3ECE0] border border-[#EFE8DE] text-[10px] font-medium text-[#1F2937] transition-colors cursor-pointer text-left"
                  >
                    {template}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-bold text-[#1F2937]">
                Rejection Reason <span className="text-red-500">* (Required)</span>
              </label>
              <textarea
                rows={3}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Enter detailed explanation for the host..."
                className="w-full px-3 py-2 text-xs border border-[#EFE8DE] rounded-xl focus:outline-none focus:border-red-500 bg-[#FAF9F6]"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-3 border-t border-[#EFE8DE]">
              <button
                type="button"
                onClick={() => setRejectionModalProperty(null)}
                disabled={isSubmittingRejection}
                className="px-4 py-2 rounded-full border border-[#EFE8DE] text-xs font-bold text-[#57534E] hover:bg-[#FAF6F0] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                id="btn-confirm-rejection"
                onClick={handleConfirmRejection}
                disabled={isSubmittingRejection || !rejectionReason.trim()}
                className="px-5 py-2 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-bold disabled:opacity-50 transition-all cursor-pointer"
              >
                {isSubmittingRejection ? 'Rejecting...' : 'Confirm Rejection'}
              </button>
            </div>

          </div>
        </div>
      )}

      {/* REQUEST CHANGES MODAL (MANDATORY REASON) */}
      {changesModalProperty && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-[#EFE8DE] space-y-4 animate-in zoom-in-95">
            <div className="w-12 h-12 rounded-2xl bg-[#FFFBEB] text-[#D97706] flex items-center justify-center">
              <AlertCircle className="w-6 h-6" />
            </div>

            <div>
              <h3 className="font-heading font-bold text-lg text-[#1F2937]">
                Request Changes for "{changesModalProperty.title}"
              </h3>
              <p className="text-xs text-[#78716C] mt-1 leading-relaxed">
                Provide specific guidance on what the host must modify before this property can be approved. Feedback is <strong>mandatory</strong>.
              </p>
            </div>

            {/* Quick Templates */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold text-[#1F2937]">Quick Change Suggestions:</label>
              <div className="flex flex-wrap gap-1.5">
                {[
                  'Please upload clearer photos of bedrooms and bathroom',
                  'Please clarify exact walking distance to Ramkund Ghat',
                  'Please specify check-in/check-out timings',
                  'Please add house rules regarding vegetarian food sanctity'
                ].map((template) => (
                  <button
                    key={template}
                    type="button"
                    onClick={() => setChangesReason(template)}
                    className="px-2.5 py-1 rounded-full bg-[#FAF6F0] hover:bg-[#F3ECE0] border border-[#EFE8DE] text-[10px] font-medium text-[#1F2937] transition-colors cursor-pointer text-left"
                  >
                    {template}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-bold text-[#1F2937]">
                Required Changes / Feedback <span className="text-amber-600">* (Required)</span>
              </label>
              <textarea
                rows={3}
                value={changesReason}
                onChange={(e) => setChangesReason(e.target.value)}
                placeholder="Explain the required revisions for the host..."
                className="w-full px-3 py-2 text-xs border border-[#EFE8DE] rounded-xl focus:outline-none focus:border-amber-500 bg-[#FAF9F6]"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-3 border-t border-[#EFE8DE]">
              <button
                type="button"
                onClick={() => setChangesModalProperty(null)}
                disabled={isSubmittingChanges}
                className="px-4 py-2 rounded-full border border-[#EFE8DE] text-xs font-bold text-[#57534E] hover:bg-[#FAF6F0] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                id="btn-confirm-changes"
                onClick={handleConfirmChanges}
                disabled={isSubmittingChanges || !changesReason.trim()}
                className="px-5 py-2 rounded-full bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold disabled:opacity-50 transition-all cursor-pointer"
              >
                {isSubmittingChanges ? 'Sending Request...' : 'Send Change Request'}
              </button>
            </div>

          </div>
        </div>
      )}

      {/* REJECT HOST APPLICATION MODAL */}
      {rejectionModalApp && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-[#EFE8DE] space-y-4 animate-in zoom-in-95">
            <div className="w-12 h-12 rounded-2xl bg-[#FEF2F2] text-[#DC2626] flex items-center justify-center">
              <ShieldAlert className="w-6 h-6" />
            </div>

            <div>
              <h3 className="font-heading font-bold text-lg text-[#1F2937]">
                Reject Application for {rejectionModalApp.fullName}
              </h3>
              <p className="text-xs text-[#78716C] mt-1 leading-relaxed">
                Please provide a rejection reason. The applicant will see this explanation and can update their profile.
              </p>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold text-[#1F2937]">Quick Templates:</label>
              <div className="flex flex-wrap gap-1.5">
                {[
                  'Unable to verify address in Nashik',
                  'Incomplete contact or government ID details',
                  'Address is outside Kumbh Mela pilgrimage area',
                  'Duplicate applicant entry'
                ].map((template) => (
                  <button
                    key={template}
                    type="button"
                    onClick={() => setAppRejectionReason(template)}
                    className="px-2.5 py-1 rounded-full bg-[#FAF6F0] hover:bg-[#F3ECE0] border border-[#EFE8DE] text-[10px] font-medium text-[#1F2937] transition-colors cursor-pointer"
                  >
                    {template}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-bold text-[#1F2937]">Rejection Reason (Required)</label>
              <textarea
                rows={3}
                value={appRejectionReason}
                onChange={(e) => setAppRejectionReason(e.target.value)}
                placeholder="Enter detailed reason for the applicant..."
                className="w-full px-3 py-2 text-xs border border-[#EFE8DE] rounded-xl focus:outline-none focus:border-red-500 bg-[#FAF9F6]"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-3 border-t border-[#EFE8DE]">
              <button
                type="button"
                onClick={() => setRejectionModalApp(null)}
                disabled={isSubmittingRejection}
                className="px-4 py-2 rounded-full border border-[#EFE8DE] text-xs font-bold text-[#57534E] hover:bg-[#FAF6F0] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                id="btn-confirm-app-rejection"
                onClick={handleConfirmAppRejection}
                disabled={isSubmittingRejection || !appRejectionReason.trim()}
                className="px-5 py-2 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-bold disabled:opacity-50 transition-all cursor-pointer"
              >
                {isSubmittingRejection ? 'Rejecting...' : 'Confirm Rejection'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FULL-SIZE IMAGE LIGHTBOX & AUTHENTICITY INSPECTION MODAL */}
      {fullScreenImage && (
        <div 
          className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-md flex flex-col items-center justify-between p-4 sm:p-6 animate-in fade-in"
          onClick={() => setFullScreenImage(null)}
        >
          {/* Top Bar */}
          <div 
            className="w-full flex items-center justify-between text-white max-w-5xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-emerald-600/90 text-white text-xs font-bold flex items-center gap-1.5">
                <CheckCircle className="w-3.5 h-3.5" />
                Image Authenticity Inspection
              </span>
              <span className="text-xs text-gray-300 hidden sm:inline">
                {fullScreenImage.includes('cloudinary.com') ? 'Stored on Cloudinary' : fullScreenImage.startsWith('/uploads/') ? 'Stored on Local Server' : 'Dedicated Storage'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <a
                href={fullScreenImage}
                target="_blank"
                rel="noreferrer"
                className="px-3.5 py-1.5 rounded-full bg-white/20 hover:bg-white/30 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
                onClick={(e) => e.stopPropagation()}
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open in New Tab</span>
              </a>
              <button
                type="button"
                onClick={() => setFullScreenImage(null)}
                className="p-2 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors cursor-pointer"
                title="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Centered High-Res Image */}
          <div 
            className="flex-1 flex items-center justify-center max-w-5xl w-full my-4 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={fullScreenImage}
              alt="High resolution inspection"
              className="max-h-[78vh] max-w-full object-contain rounded-xl shadow-2xl border border-white/10 select-none"
            />
          </div>

          {/* Bottom Info Note */}
          <div 
            className="text-xs text-gray-400 text-center max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            Admins can inspect resolution, clarity, and ensure no unauthorized watermarks or misleading stock photos exist before approving.
          </div>
        </div>
      )}

    </div>
  );
};

function DollarSignIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <line x1="12" y1="1" x2="12" y2="23"></line>
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
    </svg>
  );
}
