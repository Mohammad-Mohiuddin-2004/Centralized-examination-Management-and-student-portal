import React from 'react';
import { Link } from 'react-router-dom';
import RevaLogo from '../components/RevaLogo';
import { ArrowLeft } from 'lucide-react';

export const NotFound = () => {
  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6 text-white text-center">
      <RevaLogo className="h-16 w-16 mb-4" />
      <h1 className="text-6xl font-black text-reva-500 mb-2">404</h1>
      <h2 className="text-xl font-bold text-slate-100 mb-2">Page Not Found</h2>
      <p className="text-xs sm:text-sm text-slate-400 max-w-sm mb-6">
        The examination resource or page you are trying to access does not exist or requires authorized access.
      </p>
      <Link
        to="/login"
        className="inline-flex items-center gap-2 px-5 py-2.5 bg-reva-500 hover:bg-reva-600 text-white rounded-xl text-xs font-bold transition-all"
      >
        <ArrowLeft className="w-4 h-4" />
        Return to Portal Login
      </Link>
    </div>
  );
};

export default NotFound;
