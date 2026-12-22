import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Building2, 
  CalendarDays, 
  Cpu, 
  ClipboardList,
  Sparkles
} from 'lucide-react';

export const Sidebar = () => {
  const navItems = [
    { to: '/admin', label: 'Dashboard Overview', icon: LayoutDashboard, end: true },
    { to: '/admin/students', label: 'Student Management', icon: Users },
    { to: '/admin/blocks', label: 'Blocks & Rooms', icon: Building2 },
    { to: '/admin/timetable', label: 'Exam Timetable', icon: CalendarDays },
    { to: '/admin/allotment', label: 'Auto Seat Allotment', icon: Cpu, highlight: true },
    { to: '/admin/allotments-view', label: 'Allotment Records', icon: ClipboardList },
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 text-slate-300 min-h-[calc(100vh-4rem)] flex flex-col shrink-0">
      <div className="p-4 border-b border-slate-800/80">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          Admin Control Center
        </div>
        <div className="text-xs text-reva-400 font-medium">REVA Exam Cell</div>
      </div>

      <nav className="p-3 space-y-1.5 flex-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-medium transition-all ${
                  isActive
                    ? item.highlight
                      ? 'bg-reva-500 text-white shadow-lg shadow-reva-500/30'
                      : 'bg-slate-800 text-reva-400 border-l-4 border-reva-500 pl-2.5 font-semibold'
                    : item.highlight
                    ? 'bg-reva-500/10 text-reva-400 hover:bg-reva-500/20 border border-reva-500/30'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="flex-1">{item.label}</span>
              {item.highlight && (
                <Sparkles className="w-3 h-3 text-reva-400 shrink-0" />
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* College Info Footer */}
      <div className="p-4 border-t border-slate-800/80 text-[11px] text-slate-400">
        <div className="font-semibold text-slate-300">REVA University</div>
        <div>Rukmini Knowledge Park, Kattigenahalli, Yelahanka, Bengaluru</div>
      </div>
    </aside>
  );
};

export default Sidebar;
