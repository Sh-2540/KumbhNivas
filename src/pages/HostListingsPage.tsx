import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Building2, 
  PlusCircle, 
  Clock, 
  ShieldCheck, 
  ShieldAlert, 
  Edit3, 
  Image as ImageIcon, 
  Trash2, 
  RotateCw, 
  Eye,
  AlertCircle,
  CheckCircle2,
  X,
  UploadCloud,
  FileCheck
} from 'lucide-react';
import { api } from '../services/api';
import { Property, VerificationStatus, ListingStatus } from '../types';
import { useStays } from '../context/StayContext';
import { useAuth } from '../context/AuthContext';
import { SafeImage } from '../components/SafeImage';
import { Logo } from '../components/Logo';

export const HostListingsPage: React.FC = () => {
  const { formatCurrency, refreshProperties } = useStays();
  const { user, isAuthenticated, openAuthModal } = useAuth();
  const navigate = useNavigate();

  const [listings, setListings] = useState<Property[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [resubmittingId, setResubmittingId] = useState<string | null>(null);
  const [propertyToDelete, setPropertyToDelete] = useState<Property | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  // Quick Photo Manager modal
  const [photoManagingProperty, setPhotoManagingProperty] = useState<Property | null>(null);
  const [newPhotoUrl, setNewPhotoUrl] = useState('');
  const [isSavingPhotos, setIsSavingPhotos] = useState(false);

  const loadListings = async () => {
    if (!isAuthenticated) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const res = await api.getHostListings();
      if (res.success) {
        setListings(res.listings || []);
      }
    } catch (err) {
      console.error('Failed to load host listings', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadListings();
  }, [isAuthenticated]);

  const handleResubmit = async (propertyId: string) => {
    setResubmittingId(propertyId);
    try {
      const res = await api.resubmitHostListing(propertyId);
      if (res.success) {
        setActionSuccess('Your listing has been resubmitted for verification!');
        await loadListings();
        await refreshProperties();
        setTimeout(() => setActionSuccess(null), 4000);
      } else {
        alert(res.message || 'Failed to resubmit listing.');
      }
    } catch (err: any) {
      alert(err.message || 'Error occurred while resubmitting.');
    } finally {
      setResubmittingId(null);
    }
  };

  const handleDelete = async () => {
    if (!propertyToDelete) return;
    setIsDeleting(true);
    try {
      const res = await api.deleteProperty(propertyToDelete.id);
      if (res.success) {
        setListings(prev => prev.filter(p => p.id !== propertyToDelete.id));
        await refreshProperties();
        setPropertyToDelete(null);
        setActionSuccess('Listing deleted successfully.');
        setTimeout(() => setActionSuccess(null), 4000);
      } else {
        alert(res.message || 'Failed to delete listing.');
      }
    } catch (err: any) {
      alert(err.message || 'Error occurred while deleting listing.');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleAddPhoto = async () => {
    if (!photoManagingProperty || !newPhotoUrl.trim()) return;
    setIsSavingPhotos(true);
    try {
      const currentImages = [...photoManagingProperty.images];
      currentImages.push(newPhotoUrl.trim());
      const res = await api.updateProperty(photoManagingProperty.id, {
        images: currentImages
      });
      if (res.success) {
        setPhotoManagingProperty({ ...photoManagingProperty, images: currentImages });
        setNewPhotoUrl('');
        await loadListings();
        await refreshProperties();
      }
    } catch (err: any) {
      alert(err.message || 'Failed to update photos.');
    } finally {
      setIsSavingPhotos(false);
    }
  };

  const handleRemovePhoto = async (indexToRemove: number) => {
    if (!photoManagingProperty) return;
    if (photoManagingProperty.images.length <= 1) {
      alert('A listing must have at least one photo.');
      return;
    }
    const currentImages = photoManagingProperty.images.filter((_, idx) => idx !== indexToRemove);
    setIsSavingPhotos(true);
    try {
      const res = await api.updateProperty(photoManagingProperty.id, {
        images: currentImages
      });
      if (res.success) {
        setPhotoManagingProperty({ ...photoManagingProperty, images: currentImages });
        await loadListings();
        await refreshProperties();
      }
    } catch (err: any) {
      alert(err.message || 'Failed to remove photo.');
    } finally {
      setIsSavingPhotos(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen pb-20 bg-[#FCFAF7] flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white border border-[#EFE8DE] rounded-3xl p-8 text-center shadow-xs space-y-5">
          <Logo
            variant="stacked"
            className="h-20 w-auto object-contain mx-auto"
            alt="KumbhNivas Host Portal"
          />
          <div>
            <h2 className="font-heading font-bold text-2xl text-[#1F2937]">My Listings</h2>
            <p className="text-xs text-[#78716C] mt-1.5 leading-relaxed">
              Please sign in to view and manage your Nashik property listings.
            </p>
          </div>
          <button
            onClick={() => openAuthModal('login', 'Log in to view your listings')}
            className="w-full py-3 bg-[#C85A17] hover:bg-[#B34D10] text-white rounded-full text-xs font-bold shadow-xs transition-transform active:scale-95 cursor-pointer"
          >
            Sign In to KumbhNivas
          </button>
        </div>
      </div>
    );
  }

  return (
    <div id="host-listings-page" className="min-h-screen pb-24 lg:pb-16 bg-[#FCFAF7]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-6">
        
        {/* Header Breadcrumb & Title */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EFE8DE] pb-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-[#78716C]">
              <Link to="/host" className="hover:text-[#C85A17]">Host Dashboard</Link>
              <span>/</span>
              <span className="text-[#1F2937] font-bold">My Listings</span>
            </div>
            <h1 className="font-heading font-bold text-2xl sm:text-3xl text-[#1F2937] mt-1">
              My Property Listings
            </h1>
            <p className="text-xs text-[#78716C] mt-0.5">
              Manage your accommodations, monitor verification audits, and update photos.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              id="btn-add-listing-header"
              to="/host/new"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#C85A17] hover:bg-[#B34D10] text-white rounded-full text-xs font-bold shadow-xs transition-transform active:scale-95"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Add New Listing</span>
            </Link>
          </div>
        </div>

        {/* Action alert */}
        {actionSuccess && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{actionSuccess}</span>
          </div>
        )}

        {/* Listings List */}
        {isLoading ? (
          <div className="text-center py-16 text-xs text-[#78716C] animate-pulse">
            Loading your listings...
          </div>
        ) : listings.length === 0 ? (
          <div className="bg-white border border-[#EFE8DE] rounded-3xl p-10 text-center space-y-4 shadow-xs">
            <div className="w-14 h-14 rounded-2xl bg-[#FAF3EA] text-[#C85A17] flex items-center justify-center mx-auto">
              <Building2 className="w-7 h-7" />
            </div>
            <h3 className="font-heading font-bold text-lg text-[#1F2937]">No listings yet</h3>
            <p className="text-xs text-[#78716C] max-w-md mx-auto leading-relaxed">
              You haven't listed any properties on KumbhNivas yet. Host pilgrims visiting Nashik and Trimbakeshwar for the Kumbh Mela.
            </p>
            <Link
              to="/host/new"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#C85A17] hover:bg-[#B34D10] text-white rounded-full text-xs font-bold shadow-xs transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Create Your First Listing</span>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {listings.map((prop) => {
              const status: VerificationStatus = prop.verificationStatus || 'pending';
              const listingStatus: ListingStatus = prop.listingStatus || 'active';
              const isRejected = status === 'rejected';
              const isVerified = status === 'verified';
              const isPending = status === 'pending';
              const isDraft = status === 'draft';

              return (
                <div 
                  key={prop.id}
                  id={`host-listing-${prop.id}`}
                  className="bg-white border border-[#EFE8DE] rounded-3xl p-5 shadow-xs transition-shadow hover:shadow-sm space-y-4"
                >
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    
                    {/* Left: Cover Image + Details */}
                    <div className="flex items-start gap-4 min-w-0">
                      <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden shrink-0 border border-[#EFE8DE] relative">
                        <SafeImage
                          src={prop.images[0]}
                          alt={prop.title}
                          className="w-full h-full object-cover"
                          fallbackText={prop.title}
                        />
                        <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/60 backdrop-blur-xs text-white text-[9px] font-bold">
                          {prop.images.length} photos
                        </span>
                      </div>

                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#C85A17]">
                            {prop.propertyType}
                          </span>
                          <span className="text-gray-300">•</span>
                          <span className="text-[11px] text-[#78716C]">
                            {prop.area}, Nashik
                          </span>
                        </div>

                        <h3 className="font-heading font-bold text-base text-[#1F2937] truncate">
                          {prop.title}
                        </h3>

                        <div className="flex items-center gap-3 pt-0.5">
                          <span className="text-sm font-bold text-[#1F2937]">
                            {formatCurrency(prop.pricePerNight)}
                            <span className="text-[11px] font-normal text-[#78716C]"> / night</span>
                          </span>
                          <span className="text-gray-300">•</span>
                          <span className="text-xs text-[#57534E]">
                            Up to {prop.guestCapacity} guests
                          </span>
                        </div>

                        {/* Status Pills */}
                        <div className="flex flex-wrap items-center gap-2 pt-1.5">
                          {/* Verification Status */}
                          {isVerified ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold">
                              <ShieldCheck className="w-3 h-3 text-emerald-600" />
                              <span>Verified Stay</span>
                            </span>
                          ) : isRejected ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-50 text-red-800 border border-red-200 text-[10px] font-bold">
                              <ShieldAlert className="w-3 h-3 text-red-600" />
                              <span>Rejected</span>
                            </span>
                          ) : status === 'changes_requested' ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-900 border border-amber-300 text-[10px] font-bold">
                              <AlertCircle className="w-3 h-3 text-amber-600" />
                              <span>Changes Requested</span>
                            </span>
                          ) : isDraft ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gray-100 text-gray-700 border border-gray-200 text-[10px] font-bold">
                              <FileCheck className="w-3 h-3 text-gray-500" />
                              <span>Draft</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold">
                              <Clock className="w-3 h-3 text-amber-600" />
                              <span>Pending Verification</span>
                            </span>
                          )}

                          {/* Listing Status */}
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border ${
                            listingStatus === 'active'
                              ? 'bg-blue-50 text-blue-700 border-blue-200'
                              : 'bg-gray-100 text-gray-600 border-gray-200'
                          }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${listingStatus === 'active' ? 'bg-blue-600' : 'bg-gray-400'}`} />
                            {listingStatus === 'active' ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Actions */}
                    <div className="flex flex-wrap items-center md:flex-col md:items-end gap-2 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-[#F5EFE6]">
                      <div className="flex items-center gap-2">
                        <Link
                          to={`/stay/${prop.id}`}
                          className="px-3 py-1.5 rounded-full bg-white border border-[#EFE8DE] text-xs font-bold text-[#57534E] hover:text-[#1F2937] hover:bg-[#FAF6F0] flex items-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View</span>
                        </Link>
                        <Link
                          to={`/host/edit/${prop.id}`}
                          className="px-3.5 py-1.5 rounded-full bg-[#FAF3EA] border border-[#F6D8A8] text-xs font-bold text-[#C85A17] hover:bg-[#F6D8A8] flex items-center gap-1 transition-colors"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </Link>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setPhotoManagingProperty(prop)}
                          className="px-3 py-1.5 rounded-full bg-[#FAF6F0] border border-[#EFE8DE] text-xs font-bold text-[#1F2937] hover:bg-[#F5EFE6] flex items-center gap-1 cursor-pointer"
                        >
                          <ImageIcon className="w-3.5 h-3.5 text-[#78716C]" />
                          <span>Manage Photos</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPropertyToDelete(prop)}
                          className="p-1.5 rounded-full bg-[#FEF2F2] border border-[#FCA5A5]/50 text-[#DC2626] hover:bg-[#FEE2E2] transition-colors cursor-pointer"
                          title="Delete Listing"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                  </div>

                  {/* Changes Requested Banner & Edit/Resubmit Action */}
                  {status === 'changes_requested' && (
                    <div className="p-3.5 rounded-2xl bg-amber-50/90 border border-amber-300 space-y-2 text-xs">
                      <div className="flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                        <div className="flex-1">
                          <span className="font-bold text-amber-950">Modifications Requested by Admin:</span>
                          <p className="text-amber-900 mt-0.5 font-medium">
                            {prop.rejectionReason || prop.verificationInfo?.rejectionReason || 'Please review your listing information and update requested details.'}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 border-t border-amber-200">
                        <span className="text-[11px] text-amber-800">
                          Please update the requested details in your listing and click resubmit.
                        </span>
                        <div className="flex items-center gap-2">
                          <Link
                            to={`/host/edit/${prop.id}`}
                            className="px-3.5 py-1.5 bg-white border border-amber-300 hover:bg-amber-100 text-amber-900 rounded-full text-xs font-bold transition-colors inline-block"
                          >
                            Edit Listing
                          </Link>
                          <button
                            type="button"
                            id={`btn-resubmit-changes-${prop.id}`}
                            onClick={() => handleResubmit(prop.id)}
                            disabled={resubmittingId === prop.id}
                            className="px-4 py-1.5 bg-amber-700 hover:bg-amber-800 text-white rounded-full text-xs font-bold flex items-center gap-1.5 shadow-xs transition-transform active:scale-95 disabled:opacity-50 cursor-pointer"
                          >
                            <RotateCw className={`w-3.5 h-3.5 ${resubmittingId === prop.id ? 'animate-spin' : ''}`} />
                            <span>{resubmittingId === prop.id ? 'Resubmitting...' : 'Resubmit for Review'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Rejected Rejection Banner & Resubmit Action */}
                  {isRejected && (
                    <div className="p-3.5 rounded-2xl bg-red-50/80 border border-red-200 space-y-2 text-xs">
                      <div className="flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                        <div className="flex-1">
                          <span className="font-bold text-red-900">Verification Rejected:</span>
                          <p className="text-red-800 mt-0.5">
                            {prop.rejectionReason || prop.verificationInfo?.rejectionReason || 'Please upload authentic clear photos and correct property details.'}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 border-t border-red-100">
                        <span className="text-[11px] text-red-700">
                          Update your listing or photos and click resubmit when ready for re-audit.
                        </span>
                        <div className="flex items-center gap-2">
                          <Link
                            to={`/host/edit/${prop.id}`}
                            className="px-3.5 py-1.5 bg-white border border-red-200 hover:bg-red-100 text-red-900 rounded-full text-xs font-bold transition-colors inline-block"
                          >
                            Edit Listing
                          </Link>
                          <button
                            type="button"
                            id={`btn-resubmit-${prop.id}`}
                            onClick={() => handleResubmit(prop.id)}
                            disabled={resubmittingId === prop.id}
                            className="px-4 py-1.5 bg-red-700 hover:bg-red-800 text-white rounded-full text-xs font-bold flex items-center gap-1.5 shadow-xs transition-transform active:scale-95 disabled:opacity-50 cursor-pointer"
                          >
                            <RotateCw className={`w-3.5 h-3.5 ${resubmittingId === prop.id ? 'animate-spin' : ''}`} />
                            <span>{resubmittingId === prop.id ? 'Resubmitting...' : 'Resubmit for Verification'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                </div>
              );
            })}
          </div>
        )}

      </div>

      {/* Quick Photo Manager Modal */}
      {photoManagingProperty && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-xl w-full shadow-2xl border border-[#EFE8DE] space-y-4 animate-in zoom-in-95 max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-[#EFE8DE] pb-3">
              <div>
                <h3 className="font-heading font-bold text-base text-[#1F2937]">
                  Manage Photos: {photoManagingProperty.title}
                </h3>
                <p className="text-xs text-[#78716C]">Upload and organize gallery photographs</p>
              </div>
              <button
                onClick={() => setPhotoManagingProperty(null)}
                className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Current Photos Grid */}
            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              <div className="grid grid-cols-3 gap-2">
                {photoManagingProperty.images.map((img, idx) => (
                  <div key={idx} className="relative aspect-[4/3] rounded-xl overflow-hidden border border-[#EFE8DE] group">
                    <SafeImage src={img} alt={`Photo ${idx}`} className="w-full h-full object-cover" />
                    {idx === 0 && (
                      <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-black/70 text-white text-[8px] font-bold uppercase">
                        Cover
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleRemovePhoto(idx)}
                      disabled={isSavingPhotos}
                      className="absolute top-1 right-1 p-1 bg-red-600 text-white rounded-md opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer hover:bg-red-700"
                      title="Remove photo"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Add Photo Input */}
              <div className="pt-3 border-t border-[#EFE8DE] space-y-2">
                <label className="block text-xs font-bold text-[#1F2937]">Add Image URL</label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/..."
                    value={newPhotoUrl}
                    onChange={(e) => setNewPhotoUrl(e.target.value)}
                    className="flex-1 px-3 py-2 text-xs border border-[#EFE8DE] rounded-xl focus:outline-none focus:border-[#C85A17] bg-[#FAF9F6]"
                  />
                  <button
                    type="button"
                    onClick={handleAddPhoto}
                    disabled={isSavingPhotos || !newPhotoUrl.trim()}
                    className="px-4 py-2 bg-[#C85A17] hover:bg-[#B34D10] text-white rounded-xl text-xs font-bold transition-all disabled:opacity-50 cursor-pointer shrink-0"
                  >
                    {isSavingPhotos ? 'Adding...' : 'Add Photo'}
                  </button>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-[#EFE8DE] flex justify-end">
              <button
                type="button"
                onClick={() => setPhotoManagingProperty(null)}
                className="px-5 py-2 rounded-full bg-[#FAF6F0] text-xs font-bold text-[#1F2937] hover:bg-[#F3ECE0]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {propertyToDelete && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-[#EFE8DE] space-y-4">
            <h3 className="font-heading font-bold text-lg text-[#1F2937]">Delete Listing</h3>
            <p className="text-xs text-[#78716C]">
              Are you sure you want to delete <span className="font-bold text-[#1F2937]">"{propertyToDelete.title}"</span>? This cannot be undone.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setPropertyToDelete(null)}
                disabled={isDeleting}
                className="px-4 py-2 rounded-full border border-[#EFE8DE] text-xs font-bold text-[#57534E] hover:bg-[#FAF6F0]"
              >
                Cancel
              </button>
              <button
                type="button"
                id="btn-confirm-delete-listing"
                onClick={handleDelete}
                disabled={isDeleting}
                className="px-4 py-2 rounded-full bg-[#DC2626] hover:bg-[#B91C1C] text-white text-xs font-bold"
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
