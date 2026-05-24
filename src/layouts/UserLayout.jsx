import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';

const UserLayout = () => {
  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
      {/* Top sticky header */}
      <Navbar />

      {/* Primary scroll area */}
      <main className="flex-grow min-h-[calc(100vh-20rem)] pb-16">
        <Outlet />
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default UserLayout;
