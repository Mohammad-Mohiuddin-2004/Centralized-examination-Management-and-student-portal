import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import RevaLogo from '../components/RevaLogo';
import revaCampusImg from '../assets/reva_campus.jpg';
import { Shield, GraduationCap, Lock, User, AlertCircle, ArrowRight, MapPin } from 'lucide-react';

export const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginRoleTab, setLoginRoleTab] = useState('student'); // 'student' or 'admin'
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError('Please enter both username/SRN and password.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const userData = await login(username.trim(), password, loginRoleTab);
      if (userData.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/student');
      }
    } catch (err) {
      const message = err.response?.data?.detail || 'Authentication failed. Please verify your credentials.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  // Quick fill helper for MCA viva evaluation & testing
  const quickFill = (role) => {
    setError('');
    if (role === 'admin') {
      setLoginRoleTab('admin');
      setUsername('admin');
      setPassword('admin123');
    } else {
      setLoginRoleTab('student');
      setUsername('R23MCA001');
      setPassword('password123');
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col justify-between text-slate-100 relative bg-cover bg-center"
      style={{
        backgroundImage: `linear-gradient(to bottom, rgba(11, 26, 48, 0.88), rgba(8, 17, 27, 0.95)), url(${revaCampusImg})`,
      }}
    >
      {/* Background Graphic Accents */}
      <div className="absolute top-0 right-0 -mr-24 -mt-24 w-96 h-96 bg-reva-500/15 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 -ml-24 -mb-24 w-96 h-96 bg-blue-600/15 rounded-full blur-3xl pointer-events-none"></div>

      {/* Header Bar */}
      <header className="px-6 py-4 flex items-center justify-between border-b border-slate-800/80 bg-slate-950/70 backdrop-blur-md z-10">
        <RevaLogo className="h-10 w-10" />
        <div className="hidden sm:flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs text-slate-300 bg-slate-800/70 px-3 py-1.5 rounded-lg border border-slate-700/60">
            <MapPin className="w-3.5 h-3.5 text-reva-400" />
            <span>Yelahanka, Bengaluru - 560064</span>
          </div>
          <div className="text-right">
            <span className="text-xs font-semibold text-reva-400 uppercase tracking-widest block">
              Office of the Controller of Examinations
            </span>
            <p className="text-[10px] text-slate-400">Academic Year 2026-2027</p>
          </div>
        </div>
      </header>

      {/* Main Login Container */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 z-10">
        <div className="w-full max-w-md bg-slate-900/90 border border-slate-700/80 rounded-2xl shadow-2xl p-6 sm:p-8 backdrop-blur-xl">
          
          {/* Card Header */}
          <div className="text-center mb-6">
            <div className="inline-flex p-3 bg-reva-500/10 border border-reva-500/20 rounded-2xl mb-3">
              <RevaLogo className="h-12 w-12" showText={false} />
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Centralized Examination Portal
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              REVA University • Bengaluru, Karnataka
            </p>
          </div>

          {/* Role Tab Selector */}
          <div className="flex bg-slate-800/80 p-1 rounded-xl mb-6 border border-slate-700">
            <button
              type="button"
              onClick={() => {
                setLoginRoleTab('student');
                if (username === 'admin') setUsername('');
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold transition-all ${
                loginRoleTab === 'student'
                  ? 'bg-reva-500 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <GraduationCap className="w-4 h-4" />
              Student Portal
            </button>
            <button
              type="button"
              onClick={() => {
                setLoginRoleTab('admin');
                if (username.startsWith('R23')) setUsername('');
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold transition-all ${
                loginRoleTab === 'admin'
                  ? 'bg-slate-700 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Shield className="w-4 h-4" />
              Admin / Examiner
            </button>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="mb-4 p-3 bg-red-950/60 border border-red-700/60 rounded-xl text-red-200 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                {loginRoleTab === 'student' ? 'Student SRN' : 'Admin Username / Email'}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={loginRoleTab === 'student' ? 'e.g. R23MCA001' : 'e.g. admin'}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-reva-500 focus:border-transparent transition-all"
                />
              </div>
              {loginRoleTab === 'student' && (
                <p className="text-[11px] text-slate-400 mt-1">
                  Use your official University SRN assigned by the Examination Cell.
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your secure password"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-800/80 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-reva-500 focus:border-transparent transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-reva-600 to-reva-500 hover:from-reva-500 hover:to-reva-600 text-white font-bold text-sm rounded-xl shadow-lg shadow-reva-500/25 transition-all transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Authenticating...</span>
                </>
              ) : (
                <>
                  <span>Sign In to Examination Portal</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Logins Box (MCA Project Viva Evaluation Aid) */}
          <div className="mt-6 pt-5 border-t border-slate-800 text-center">
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
              MCA Project Viva / Demo Credentials
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => quickFill('admin')}
                className="flex-1 px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-medium border border-slate-700 transition-colors"
              >
                Fill Admin (admin)
              </button>
              <button
                type="button"
                onClick={() => quickFill('student')}
                className="flex-1 px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-medium border border-slate-700 transition-colors"
              >
                Fill Student (R23MCA001)
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* University Footer */}
      <footer className="px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400 border-t border-slate-800/80 bg-slate-950/80 backdrop-blur-md">
        <div>© 2026 REVA University, Bengaluru • Centralized Examination Management System</div>
        <div className="text-[11px] text-slate-500">Venue: Sir M. Visvesvaraya Block (SVB) • MCA Minor Project</div>
      </footer>
    </div>
  );
};

export default Login;
