import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { examsApi, allotmentsApi } from '../../services/api';
import RevaLogo from '../../components/RevaLogo';
import revaCampusImg from '../../assets/reva_campus.jpg';
import { 
  GraduationCap, 
  CalendarDays, 
  Armchair, 
  Clock, 
  DoorClosed, 
  Printer, 
  Download, 
  CheckCircle2, 
  ShieldCheck,
  Building2,
  FileCheck2,
  Sparkles
} from 'lucide-react';

export const StudentDashboard = () => {
  const { user } = useAuth();
  const [timetable, setTimetable] = useState([]);
  const [allotments, setAllotments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStudentData = async () => {
      try {
        setLoading(true);
        const [ttRes, alRes] = await Promise.all([
          examsApi.getMyTimetable(),
          allotmentsApi.getMyAllotment()
        ]);
        setTimetable(ttRes.data);
        setAllotments(alRes.data);
      } catch (err) {
        console.error("Failed to load student exam info:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchStudentData();
  }, []);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12">
      
      {/* Top Welcome Profile Card with Authentic REVA Campus Background */}
      <div 
        className="rounded-2xl p-6 sm:p-8 text-white shadow-xl border border-slate-700 relative overflow-hidden bg-cover bg-center"
        style={{
          backgroundImage: `linear-gradient(to right, rgba(8, 17, 27, 0.94) 45%, rgba(11, 26, 48, 0.88) 100%), url(${revaCampusImg})`,
        }}
      >
        <div className="absolute right-0 top-0 w-80 h-80 bg-reva-500/15 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-reva-500 to-reva-600 flex items-center justify-center text-white font-black text-2xl shadow-lg shadow-reva-500/30 shrink-0 border border-reva-400/30">
              <GraduationCap className="w-9 h-9" />
            </div>

            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-reva-500/20 border border-reva-500/30 rounded-full text-reva-400 text-xs font-semibold uppercase tracking-wider mb-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Verified REVA Examinee
              </div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                Welcome, {user?.name || user?.username}
              </h1>
              <p className="text-slate-300 text-xs sm:text-sm mt-0.5">
                Official Examination Timetable & Seat Allotment Information
              </p>
            </div>
          </div>

          {/* Quick Print Button */}
          <div className="flex items-center gap-3 no-print">
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-reva-500 to-reva-600 hover:from-reva-600 hover:to-reva-500 text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-reva-500/25 transition-all transform active:scale-95 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Print Hall Ticket & Allotment
            </button>
          </div>
        </div>

        {/* Student Profile Data Strip */}
        <div className="mt-6 pt-6 border-t border-slate-700/80 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700">
            <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Student SRN</span>
            <span className="font-mono text-base font-black text-reva-400">{user?.srn || user?.username}</span>
          </div>

          <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700">
            <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Enrolled Course</span>
            <span className="text-sm font-bold text-slate-100">{user?.course || 'MCA'}</span>
          </div>

          <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700">
            <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Current Semester</span>
            <span className="text-sm font-bold text-slate-100">Semester {user?.semester || 3}</span>
          </div>

          <div className="bg-slate-800/60 p-3 rounded-xl border border-slate-700">
            <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Department</span>
            <span className="text-xs font-semibold text-slate-300 truncate block">
              {user?.department || 'School of Computer Science & Applications'}
            </span>
          </div>
        </div>
      </div>

      {/* SECTION B: MY SEAT ALLOTMENT CARDS (OFFICIAL PASS STYLE) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2">
              <Armchair className="w-5 h-5 text-reva-500" />
              My Examination Seat Allotments
            </h2>
            <p className="text-xs text-slate-500">
              Allocated bench and room locations for your registered examinations
            </p>
          </div>
          <span className="text-xs font-bold text-slate-500">
            {allotments.length} Paper(s) Allotted
          </span>
        </div>

        {loading ? (
          <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-slate-400">
            <div className="inline-block w-6 h-6 border-2 border-reva-500 border-t-transparent rounded-full animate-spin mb-2"></div>
            <div>Loading seat allotments...</div>
          </div>
        ) : allotments.length === 0 ? (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 text-center text-amber-900 space-y-2">
            <p className="font-bold text-sm">Seating Allotment In Progress</p>
            <p className="text-xs text-amber-800 max-w-md mx-auto">
              Your examination seat has not yet been generated by the Examination Cell. Please check back shortly or consult your department coordinator.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {allotments.map((a) => (
              <div 
                key={a.id} 
                className="printable-card bg-white rounded-2xl border-2 border-slate-200 shadow-md hover:shadow-lg transition-all overflow-hidden flex flex-col justify-between"
              >
                {/* Official University Header */}
                <div className="bg-gradient-to-r from-reva-navy-900 to-reva-navy-800 p-4 text-white flex items-center justify-between border-b border-reva-500">
                  <div className="flex items-center gap-2">
                    <RevaLogo className="h-8 w-8" showText={false} />
                    <div>
                      <div className="font-serif font-black text-sm tracking-wider">REVA UNIVERSITY</div>
                      <div className="text-[9px] uppercase tracking-widest text-reva-400">Examination Seating Pass</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="font-mono text-xs font-black text-reva-400 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
                      {a.subject_code}
                    </span>
                  </div>
                </div>

                {/* Exam Details Body */}
                <div className="p-5 space-y-4">
                  <div>
                    <h3 className="text-base font-black text-slate-900 leading-snug">
                      {a.subject_name}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">{a.exam_name}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs py-2 border-y border-slate-100">
                    <div className="flex items-center gap-2 text-slate-600">
                      <CalendarDays className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>{a.exam_date}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600">
                      <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>{a.start_time} - {a.end_time}</span>
                    </div>
                  </div>

                  {/* Seat Allocation Badge Box */}
                  <div className="bg-gradient-to-br from-reva-50 via-orange-50/50 to-amber-50 p-4 rounded-xl border border-reva-200">
                    <div className="text-[10px] uppercase font-bold text-reva-700 tracking-wider text-center mb-2">
                      Official Seating Allocation
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-center divide-x divide-reva-200">
                      <div>
                        <span className="text-[10px] text-slate-500 uppercase font-semibold block">Block & Room</span>
                        <strong className="text-sm font-black text-slate-900 block mt-0.5">{a.room_number}</strong>
                        <span className="text-[10px] text-slate-600 block">{a.block_name}</span>
                      </div>

                      <div>
                        <span className="text-[10px] text-slate-500 uppercase font-semibold block">Bench Number</span>
                        <strong className="text-xl font-black text-slate-900 block mt-0.5">{a.bench_number}</strong>
                        <span className="text-[10px] text-slate-500 block">Row Assigned</span>
                      </div>

                      <div>
                        <span className="text-[10px] text-slate-500 uppercase font-semibold block">Seat Position</span>
                        <strong className={`text-2xl font-black block mt-0.5 ${
                          a.seat_position === 'A' ? 'text-blue-700' : 'text-emerald-700'
                        }`}>
                          {a.seat_position}
                        </strong>
                        <span className="text-[10px] font-bold text-slate-600 block">
                          {a.seat_position === 'A' ? 'Left Side' : 'Right Side'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card Footer Barcode & Candidate verification */}
                <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 text-emerald-700 font-bold text-[11px]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Allocated to: {user?.srn}</span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400">
                    AUTH-{a.id.toString().padStart(6, '0')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* SECTION A: MY EXAMINATION TIMETABLE */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-reva-500" />
              My Examination Timetable
            </h2>
            <p className="text-xs text-slate-500">
              Applicable papers for {user?.course || 'MCA'} - Semester {user?.semester || 3}
            </p>
          </div>
        </div>

        <div className="printable-card bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                  <th className="py-3 px-4">Exam Date</th>
                  <th className="py-3 px-4">Subject Code</th>
                  <th className="py-3 px-4">Subject Name</th>
                  <th className="py-3 px-4">Session & Timing</th>
                  <th className="py-3 px-4">Allocated Room</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                {loading ? (
                  <tr>
                    <td colSpan="5" className="py-8 text-center text-slate-400">
                      Loading examination schedule...
                    </td>
                  </tr>
                ) : timetable.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-8 text-center text-slate-400 italic">
                      No examination schedule found for your course and semester.
                    </td>
                  </tr>
                ) : (
                  timetable.map((t) => {
                    const matchAllotment = allotments.find((al) => al.exam_id === t.id);
                    return (
                      <tr key={t.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3 px-4 font-bold text-slate-900">
                          {t.exam_date}
                        </td>
                        <td className="py-3 px-4 font-mono font-bold text-slate-700">
                          {t.subject_code}
                        </td>
                        <td className="py-3 px-4 font-semibold text-slate-900">
                          {t.subject_name}
                        </td>
                        <td className="py-3 px-4 text-slate-600">
                          <span className="font-semibold text-slate-800">{t.session}</span>
                          <span className="text-slate-400 block text-[11px]">{t.start_time} - {t.end_time}</span>
                        </td>
                        <td className="py-3 px-4">
                          {matchAllotment ? (
                            <span className="inline-flex items-center gap-1 font-bold text-reva-700 bg-reva-50 px-2.5 py-1 rounded-lg border border-reva-200">
                              <DoorClosed className="w-3.5 h-3.5" />
                              Room {matchAllotment.room_number}, Bench {matchAllotment.bench_number} (Seat {matchAllotment.seat_position})
                            </span>
                          ) : (
                            <span className="text-slate-400 text-xs italic">Awaiting Seating</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Instructions & Guidelines Box */}
      <section className="bg-slate-100 rounded-2xl p-6 border border-slate-200 text-xs text-slate-600 space-y-2 no-print">
        <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-reva-500" />
          Important Examination Guidelines for Students
        </h3>
        <ul className="list-disc list-inside space-y-1 text-slate-600">
          <li>Candidates must occupy only their officially allotted bench number and seat position (Seat A / Seat B).</li>
          <li>Bring your official University Identity Card and this printed Seating Pass to every examination session.</li>
          <li>Candidates will not be admitted into the examination hall after 15 minutes from the scheduled start time.</li>
          <li>Possession of mobile phones, smart watches, or programmable calculators inside the examination hall is strictly prohibited.</li>
        </ul>
      </section>

    </div>
  );
};

export default StudentDashboard;
