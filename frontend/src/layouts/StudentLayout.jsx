import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';

export const StudentLayout = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
        <Outlet />
      </main>
      <footer className="py-4 border-t border-slate-200 text-center text-xs text-slate-400 no-print">
        © 2026 REVA University, Bengaluru • Controller of Examinations Portal
      </footer>
    </div>
  );
};

export default StudentLayout;
