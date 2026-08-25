import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { StayProvider } from './context/StayContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { MobileBottomNav } from './components/MobileBottomNav';
import { FilterModal } from './components/FilterModal';
import { AuthModal } from './components/AuthModal';

// Pages
import { HomePage } from './pages/HomePage';
import { ExplorePage } from './pages/ExplorePage';
import { DestinationDetailPage } from './pages/DestinationDetailPage';
import { MapViewPage } from './pages/MapViewPage';
import { PropertyDetailPage } from './pages/PropertyDetailPage';
import { BookingPage } from './pages/BookingPage';
import { TripsPage } from './pages/TripsPage';
import { WishlistPage } from './pages/WishlistPage';
import { MessagesPage } from './pages/MessagesPage';
import { ProfilePage } from './pages/ProfilePage';
import { HostDashboardPage } from './pages/HostDashboardPage';
import { HostListingsPage } from './pages/HostListingsPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { CreateListingPage } from './pages/CreateListingPage';
import { EditListingPage } from './pages/EditListingPage';
import { NotFoundPage } from './pages/NotFoundPage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <StayProvider>
          <div className="min-h-screen flex flex-col bg-[#FCFAF7] text-[#1F2937] antialiased font-sans selection:bg-[#FDE68A] selection:text-[#7C2D12]">
            
            {/* Top Navigation */}
            <Navbar />

            {/* Main Application Routes */}
            <div className="flex-1">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/explore" element={<ExplorePage />} />
                <Route path="/destination/:id" element={<DestinationDetailPage />} />
                <Route path="/destinations/:id" element={<DestinationDetailPage />} />
                <Route path="/map" element={<MapViewPage />} />
                <Route path="/stay/:id" element={<PropertyDetailPage />} />
                <Route path="/book/:id" element={<BookingPage />} />
                <Route path="/trips" element={<TripsPage />} />
                <Route path="/wishlist" element={<WishlistPage />} />
                <Route path="/messages" element={<MessagesPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/host" element={<HostDashboardPage />} />
                <Route path="/host/dashboard" element={<HostDashboardPage />} />
                <Route path="/host/listings" element={<HostListingsPage />} />
                <Route path="/host/new" element={<CreateListingPage />} />
                <Route path="/host/edit/:id" element={<EditListingPage />} />
                <Route path="/admin" element={<AdminDashboardPage />} />
                <Route path="/admin/verifications" element={<AdminDashboardPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </div>

            {/* Global Dark Background Footer */}
            <Footer />

            {/* Global Shared Modals */}
            <FilterModal />
            <AuthModal />

            {/* Mobile Bottom Floating Navigation Bar */}
            <MobileBottomNav />

          </div>
        </StayProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
