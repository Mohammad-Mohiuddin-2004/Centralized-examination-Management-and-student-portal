import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { analyticsApi } from '../../services/api';
import StatCard from '../../components/StatCard';
import revaCampusImg from '../../assets/reva_campus.jpg';
import { 
  Users, 
  Building2, 
  DoorClosed, 
  Armchair, 
  CalendarDays, 
  CheckCircle2, 
  Sparkles,
  ArrowRight,
  TrendingUp,
  Percent
} from 'lucide-react';

export const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = async () => {
    try {
      setLoading(true);
      const res = await analyticsApi.getOverview();
      setStats(res.data);
    } catch (err) {
      console.error(err);
      setError('Failed to load dashboard metrics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-reva-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 text-sm font-medium">Loading Dashboard Analytics...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl text-sm">
          {error}
        </div>
      </div>
    );
  }

  const occupancyRate = stats.total_capacity > 0
    ? Math.round((stats.total_allotted_seats / stats.total_capacity) * 100)
    : 0;

  return (
    <div className="space-y-6">
      {/* Welcome Banner with Authentic REVA Campus Background */}
      <div 
        className="rounded-2xl p-6 sm:p-8 text-white shadow-lg border border-slate-700 relative overflow-hidden bg-cover bg-center"
        style={{
          backgroundImage: `linear-gradient(to right, rgba(8, 17, 27, 0.94) 40%, rgba(11, 26, 48, 0.85) 100%), url(${revaCampusImg})`,
        }}
      >
        <div className="absolute right-0 top-0 w-80 h-80 bg-reva-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-reva-500/20 border border-reva-500/30 rounded-full text-reva-400 text-xs font-semibold uppercase tracking-wider mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              Office of the Controller of Examinations
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              REVA Examination Management Portal
            </h1>
            <p className="text-slate-300 text-sm mt-1 max-w-2xl">
              Centralized automated seat allocation, examination timetable distribution, and seating capacity optimization for REVA University.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/admin/allotment"
              className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-reva-500 to-reva-600 hover:from-reva-600 hover:to-reva-500 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md shadow-reva-500/25 transition-all transform active:scale-95"
            >
              <Sparkles className="w-4 h-4" />
              Auto Seat Allotment
            </Link>
            <Link
              to="/admin/students"
              className="flex items-center gap-2 px-4 py-2.5 bg-slate-800/80 hover:bg-slate-700 text-slate-200 font-semibold text-xs sm:text-sm rounded-xl border border-slate-700 transition-colors"
            >
              Manage Students
            </Link>
          </div>
        </div>
      </div>

      {/* Primary Statistic Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Students"
          value={stats.total_students}
          subtitle={`${stats.active_students} active examinees`}
          icon={Users}
          color="blue"
        />
        <StatCard
          title="Exam Blocks"
          value={stats.total_blocks}
          subtitle={`${stats.total_rooms} Examination Rooms`}
          icon={Building2}
          color="emerald"
        />
        <StatCard
          title="Total Benches"
          value={stats.total_benches}
          subtitle={`${stats.total_capacity} total seating capacity`}
          icon={Armchair}
          color="purple"
        />
        <StatCard
          title="Seat Utilization"
          value={`${occupancyRate}%`}
          subtitle={`${stats.total_allotted_seats} of ${stats.total_capacity} allotted`}
          icon={Percent}
          color="orange"
        />
      </div>

      {/* Secondary Stats Grid: Capacity & Examination Sessions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Exam Sessions</div>
            <div className="text-2xl font-black text-slate-900 mt-1">{stats.total_exams}</div>
            <div className="text-xs text-slate-500 mt-0.5">Published timetables</div>
          </div>
          <div className="p-3 bg-amber-500/10 text-amber-600 rounded-xl border border-amber-500/20">
            <CalendarDays className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Allotted Students</div>
            <div className="text-2xl font-black text-emerald-600 mt-1">{stats.total_allotted_seats}</div>
            <div className="text-xs text-slate-500 mt-0.5">Assigned to benches</div>
          </div>
          <div className="p-3 bg-emerald-500/10 text-emerald-600 rounded-xl border border-emerald-500/20">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Remaining Capacity</div>
            <div className="text-2xl font-black text-blue-600 mt-1">{stats.remaining_seating_capacity}</div>
            <div className="text-xs text-slate-500 mt-0.5">Vacant seating available</div>
          </div>
          <div className="p-3 bg-blue-500/10 text-blue-600 rounded-xl border border-blue-500/20">
            <DoorClosed className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Two Column Section: Block Capacity & Recent Exams */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Block Capacity Breakdown */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-bold text-slate-800 text-base">Examination Blocks & Room Capacity</h2>
              <p className="text-xs text-slate-500">Live capacity status across campus blocks</p>
            </div>
            <Link
              to="/admin/blocks"
              className="text-xs font-semibold text-reva-600 hover:text-reva-700 flex items-center gap-1"
            >
              Manage Blocks <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-4">
            {stats.block_summary && stats.block_summary.length > 0 ? (
              stats.block_summary.map((b) => (
                <div key={b.id} className="p-4 bg-slate-50 rounded-xl border border-slate-200/80">
                  <div className="flex items-center justify-between mb-2">
                    <div className="font-bold text-slate-900 text-sm flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-reva-500" />
                      {b.name}
                    </div>
                    <span className="text-xs font-bold px-2 py-0.5 bg-blue-100 text-blue-800 rounded-full">
                      {b.room_count} Active Rooms
                    </span>
                  </div>
                  <div className="flex justify-between text-xs text-slate-600 mb-1.5">
                    <span>Configured Capacity</span>
                    <span className="font-semibold text-slate-900">{b.capacity} Seats (20 benches/room x 2)</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-reva-500 to-reva-600 h-2.5 rounded-full"
                      style={{ width: `${Math.min(100, (b.capacity / (stats.total_capacity || 1)) * 100)}%` }}
                    ></div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-500 italic">No examination blocks configured yet.</p>
            )}
          </div>
        </div>

        {/* Recent Exams & Allotments */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-bold text-slate-800 text-base">Recent Examination Timetable</h2>
              <p className="text-xs text-slate-500">Upcoming papers and student seating allocation</p>
            </div>
            <Link
              to="/admin/timetable"
              className="text-xs font-semibold text-reva-600 hover:text-reva-700 flex items-center gap-1"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {stats.recent_exams && stats.recent_exams.length > 0 ? (
              stats.recent_exams.map((ex) => (
                <div key={ex.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-slate-900 text-sm truncate">
                      {ex.subject_name}
                    </div>
                    <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                      <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded text-slate-700 text-[11px]">
                        {ex.subject_code}
                      </span>
                      <span>•</span>
                      <span>{ex.course} Sem {ex.semester}</span>
                      <span>•</span>
                      <span>{ex.exam_date}</span>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${
                      ex.allotted_count > 0 
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}>
                      {ex.allotted_count > 0 ? `${ex.allotted_count} Seats Allotted` : 'Needs Allotment'}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-500 italic py-4">No examination schedules added yet.</p>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default AdminDashboard;
