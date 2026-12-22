import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import RevaLogo from './RevaLogo';
import { LogOut, User, Shield, GraduationCap, Bell } from 'lucide-react';

export const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="bg-reva-navy-900 border-b border-slate-800 text-white sticky top-0 z-30 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo and System Title */}
        <div className="flex items-center gap-4">
          <RevaLogo className="h-10 w-10" />
          <div className="hidden sm:block border-l border-slate-700 pl-4">
            <h1 className="text-sm font-bold tracking-tight text-white uppercase">
              Centralized Examination Portal
            </h1>
            <p className="text-[11px] text-slate-400">Office of the Controller of Examinations</p>
          </div>
        </div>

        {/* User Info and Controls */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${
              isAdmin ? 'bg-reva-500 text-white' : 'bg-blue-600 text-white'
            }`}>
              {isAdmin ? <Shield className="w-4 h-4" /> : <GraduationCap className="w-4 h-4" />}
            </div>
            <div className="text-left hidden md:block">
              <div className="text-xs font-semibold text-slate-200">
                {user?.name || user?.username}
              </div>
              <div className="text-[10px] text-slate-400 flex items-center gap-1.5">
                <span className={`inline-block w-1.5 h-1.5 rounded-full ${isAdmin ? 'bg-emerald-400' : 'bg-blue-400'}`}></span>
                {isAdmin ? 'System Administrator' : `Student (${user?.username})`}
              </div>
            </div>
          </div>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-red-600/20 text-red-400 hover:bg-red-600 hover:text-white rounded-lg text-xs font-medium transition-colors border border-red-800/50"
            title="Sign out of portal"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
