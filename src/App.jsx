import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import UserLayout from './layouts/UserLayout.jsx';

// Pages
import Home from './pages/Home.jsx';
import RoomListing from './pages/RoomListing.jsx';
import RoomDetail from './pages/RoomDetail.jsx';
import Booking from './pages/Booking.jsx';
import BookingHistory from './pages/BookingHistory.jsx';
import Profile from './pages/Profile.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import PaymentSuccess from './pages/PaymentSuccess.jsx';
import PaymentFailed from './pages/PaymentFailed.jsx';
import VNPayReturn from './pages/VNPayReturn.jsx';
import MomoReturn from './pages/MomoReturn.jsx';
import NotFound from './pages/NotFound.jsx';

// Toast Container Styles
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// PWA Update Prompt
import ReloadPrompt from './components/ReloadPrompt.jsx';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Main User Public Layout Pages */}
          <Route element={<UserLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/rooms" element={<RoomListing />} />
            <Route path="/rooms/:id" element={<RoomDetail />} />
            
            {/* Authenticated user routes */}
            <Route element={<ProtectedRoute />}>
              <Route path="/booking" element={<Booking />} />
              <Route path="/my-bookings" element={<BookingHistory />} />
              <Route path="/profile" element={<Profile />} />
            </Route>

            {/* Payment redirect targets */}
            <Route path="/checkout/vnpay-return" element={<VNPayReturn />} />
            <Route path="/checkout/momo-return" element={<MomoReturn />} />
            <Route path="/payments/vnpay/return" element={<PaymentSuccess />} />
            <Route path="/payments/vnpay/failed" element={<PaymentFailed />} />
            
            {/* Catch-all 404 */}
            <Route path="*" element={<NotFound />} />
          </Route>

          {/* Individual Login/Register panels (isolated views) */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Routes>

        {/* Global styled message notifier alert */}
        <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} newestOnTop />
        
        {/* PWA Updates and Offline prompt */}
        <ReloadPrompt />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
