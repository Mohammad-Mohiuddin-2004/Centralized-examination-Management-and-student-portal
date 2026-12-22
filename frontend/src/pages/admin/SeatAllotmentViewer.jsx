import React, { useState, useEffect } from 'react';
import { allotmentsApi, examsApi, blocksApi } from '../../services/api';
import Modal from '../../components/Modal';
import { 
  ClipboardList, 
  Search, 
  Download, 
  Printer, 
  Edit3, 
  Trash2, 
  DoorClosed, 
  Armchair, 
  CheckCircle2, 
  AlertCircle,
  FileSpreadsheet,
  FileText
} from 'lucide-react';

export const SeatAllotmentViewer = () => {
  const [allotments, setAllotments] = useState([]);
  const [exams, setExams] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedExamId, setSelectedExamId] = useState('');
  const [selectedRoomId, setSelectedRoomId] = useState('');
  const [search, setSearch] = useState('');

  // Manual Edit State
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);
  const [selectedAllotment, setSelectedAllotment] = useState(null);
  const [manualForm, setManualForm] = useState({
    new_room_id: '',
    new_bench_number: 1,
    new_seat_position: 'A'
  });

  // Printable Room Chart State
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [printChartData, setPrintChartData] = useState(null);
  const [printLoading, setPrintLoading] = useState(false);

  const [message, setMessage] = useState({ type: '', text: '' });

  const fetchInit = async () => {
    try {
      const [eRes, rRes] = await Promise.all([
        examsApi.getAll(),
        blocksApi.getRooms()
      ]);
      setExams(eRes.data);
      setRooms(rRes.data);
      if (eRes.data.length > 0 && !selectedExamId) {
        setSelectedExamId(eRes.data[0].id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAllotments = async () => {
    try {
      setLoading(true);
      const params = {};
      if (selectedExamId) params.exam_id = selectedExamId;
      if (selectedRoomId) params.room_id = selectedRoomId;
      if (search.trim()) params.search = search.trim();

      const res = await allotmentsApi.getAll(params);
      setAllotments(res.data);
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: 'Failed to fetch allotment records.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInit();
  }, []);

  useEffect(() => {
    fetchAllotments();
  }, [selectedExamId, selectedRoomId, search]);

  const handleOpenManualEdit = (a) => {
    setSelectedAllotment(a);
    setManualForm({
      new_room_id: a.room_id,
      new_bench_number: a.bench_number,
      new_seat_position: a.seat_position
    });
    setIsManualModalOpen(true);
  };

  const handleSaveManualSeat = async (e) => {
    e.preventDefault();
    try {
      const res = await allotmentsApi.manualChange({
        allotment_id: selectedAllotment.id,
        new_room_id: Number(manualForm.new_room_id),
        new_bench_number: Number(manualForm.new_bench_number),
        new_seat_position: manualForm.new_seat_position.toUpperCase()
      });
      setMessage({ type: 'success', text: res.data.message });
      setIsManualModalOpen(false);
      fetchAllotments();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.detail || 'Seat change failed.' });
    }
  };

  const handleClearAllotments = async () => {
    if (!selectedExamId) return;
    const examObj = exams.find((e) => e.id === Number(selectedExamId));
    if (!window.confirm(`Clear all seat allotments for '${examObj?.subject_name}'?`)) return;
    try {
      await allotmentsApi.clear(selectedExamId);
      setMessage({ type: 'success', text: 'Allotments cleared.' });
      fetchAllotments();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.detail || 'Clear failed.' });
    }
  };

  const handleOpenPrintChart = async (roomId) => {
    if (!selectedExamId) {
      alert('Please select an examination first.');
      return;
    }
    const targetRoomId = roomId || (allotments.length > 0 ? allotments[0].room_id : rooms[0]?.id);
    if (!targetRoomId) {
      alert('No room available for seating chart.');
      return;
    }

    try {
      setPrintLoading(true);
      setIsPrintModalOpen(true);
      const res = await allotmentsApi.getRoomSheet(selectedExamId, targetRoomId);
      setPrintChartData(res.data);
    } catch (err) {
      alert(err.response?.data?.detail || 'Could not load room seating chart.');
      setIsPrintModalOpen(false);
    } finally {
      setPrintLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <ClipboardList className="w-6 h-6 text-reva-500" />
            Examination Seat Allotment Records
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            View bench allocations, adjust individual seats, print room charts, and export Excel reports
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Export Excel Button */}
          <a
            href={allotmentsApi.getExportUrl(selectedExamId, 'xlsx')}
            download
            className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-xl shadow-sm transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Export Excel
          </a>

          {/* Export CSV Button */}
          <a
            href={allotmentsApi.getExportUrl(selectedExamId, 'csv')}
            download
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 transition-colors"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </a>

          {/* Printable Door Chart */}
          <button
            onClick={() => handleOpenPrintChart(selectedRoomId)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-reva-500 hover:bg-reva-600 text-white text-xs font-bold rounded-xl shadow-md shadow-reva-500/20 transition-all"
          >
            <Printer className="w-4 h-4" />
            Print Room Seating Chart
          </button>
        </div>
      </div>

      {/* Notifications */}
      {message.text && (
        <div className={`p-4 rounded-xl text-xs sm:text-sm flex items-center justify-between gap-2 ${
          message.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-800 border border-red-200'
        }`}>
          <div className="flex items-center gap-2">
            {message.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertCircle className="w-4 h-4 text-red-600" />}
            <span>{message.text}</span>
          </div>
          <button onClick={() => setMessage({ type: '', text: '' })} className="font-bold text-xs uppercase opacity-60 hover:opacity-100">
            Dismiss
          </button>
        </div>
      )}

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-3">
        {/* Exam Select */}
        <div className="flex-1">
          <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Filter by Examination</label>
          <select
            value={selectedExamId}
            onChange={(e) => setSelectedExamId(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs sm:text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-reva-500"
          >
            <option value="">All Examinations</option>
            {exams.map((ex) => (
              <option key={ex.id} value={ex.id}>
                {ex.subject_code} - {ex.subject_name} ({ex.exam_date})
              </option>
            ))}
          </select>
        </div>

        {/* Room Select */}
        <div className="w-full md:w-56">
          <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Filter by Room</label>
          <select
            value={selectedRoomId}
            onChange={(e) => setSelectedRoomId(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs sm:text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-reva-500"
          >
            <option value="">All Rooms</option>
            {rooms.map((r) => (
              <option key={r.id} value={r.id}>
                Room {r.room_number} ({r.block_name})
              </option>
            ))}
          </select>
        </div>

        {/* Search */}
        <div className="w-full md:w-64">
          <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1">Search SRN / Name</label>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="e.g. R23MCA001"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-reva-500"
            />
          </div>
        </div>
      </div>

      {/* Allotment Records Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Allotted Examinees ({allotments.length})
          </div>

          {selectedExamId && allotments.length > 0 && (
            <button
              onClick={handleClearAllotments}
              className="text-xs font-semibold text-red-600 hover:text-red-700 flex items-center gap-1"
            >
              <Trash2 className="w-3.5 h-3.5" /> Clear Allotments for this Exam
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                <th className="py-3 px-4">Student SRN</th>
                <th className="py-3 px-4">Student Name</th>
                <th className="py-3 px-4">Subject</th>
                <th className="py-3 px-4">Block & Room</th>
                <th className="py-3 px-4">Bench No.</th>
                <th className="py-3 px-4">Seat Position</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
              {loading ? (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-slate-400">
                    <div className="inline-block w-6 h-6 border-2 border-reva-500 border-t-transparent rounded-full animate-spin mb-2"></div>
                    <div>Loading seat records...</div>
                  </td>
                </tr>
              ) : allotments.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-slate-400 italic">
                    No seat allotments found matching the filter criteria. Go to "Auto Seat Allotment" to generate allocations.
                  </td>
                </tr>
              ) : (
                allotments.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-slate-900">
                      {a.student_srn}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800">
                      {a.student_name}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      <div className="font-semibold text-slate-800">{a.subject_code}</div>
                      <div className="text-[11px] text-slate-400 truncate max-w-xs">{a.subject_name}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">Room {a.room_number}</div>
                      <div className="text-[11px] text-slate-500">{a.block_name}</div>
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-reva-700">
                      Bench {a.bench_number}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-black ${
                        a.seat_position === 'A'
                          ? 'bg-blue-100 text-blue-800 border border-blue-200'
                          : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      }`}>
                        Seat {a.seat_position}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => handleOpenManualEdit(a)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-slate-600 hover:text-reva-600 hover:bg-slate-100 rounded-lg text-xs font-semibold transition-colors"
                        title="Reassign / Swap Seat"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Swap/Move</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Manual Seat Swap / Move */}
      <Modal
        isOpen={isManualModalOpen}
        onClose={() => setIsManualModalOpen(false)}
        title={`Reassign Seat for ${selectedAllotment?.student_name} (${selectedAllotment?.student_srn})`}
      >
        <form onSubmit={handleSaveManualSeat} className="space-y-4 text-xs sm:text-sm">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
            <span className="text-slate-400 block uppercase font-bold text-[10px]">Current Assignment</span>
            <div className="font-semibold text-slate-800 mt-0.5">
              Room {selectedAllotment?.room_number} • Bench {selectedAllotment?.bench_number} • Seat {selectedAllotment?.seat_position}
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Target Room *</label>
            <select
              value={manualForm.new_room_id}
              onChange={(e) => setManualForm({ ...manualForm, new_room_id: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-reva-500"
            >
              {rooms.map((r) => (
                <option key={r.id} value={r.id}>
                  Room {r.room_number} ({r.block_name}) - {r.total_benches} benches
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Bench Number *</label>
              <input
                type="number"
                min="1"
                max="200"
                required
                value={manualForm.new_bench_number}
                onChange={(e) => setManualForm({ ...manualForm, new_bench_number: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-reva-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Seat Position *</label>
              <select
                value={manualForm.new_seat_position}
                onChange={(e) => setManualForm({ ...manualForm, new_seat_position: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-reva-500"
              >
                <option value="A">Seat A (Left)</option>
                <option value="B">Seat B (Right)</option>
                <option value="C">Seat C</option>
              </select>
            </div>
          </div>

          <p className="text-[11px] text-slate-500">
            Note: If the chosen seat is already occupied by another student, the system will automatically swap their seats cleanly.
          </p>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsManualModalOpen(false)}
              className="px-4 py-2 border border-slate-300 text-slate-600 hover:bg-slate-50 font-semibold rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-reva-500 hover:bg-reva-600 text-white font-bold rounded-lg shadow-md transition-colors"
            >
              Update Seat Assignment
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Printable Room Seating Door Chart */}
      <Modal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        title="Room Seating Door Chart (Noticeboard / Door Display)"
        maxWidth="max-w-4xl"
      >
        {printLoading || !printChartData ? (
          <div className="p-12 text-center text-slate-400">
            <div className="inline-block w-6 h-6 border-2 border-reva-500 border-t-transparent rounded-full animate-spin mb-2"></div>
            <div>Preparing printable chart...</div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex justify-between items-center no-print">
              <span className="text-xs text-slate-500">Official Seating Display Chart</span>
              <button
                onClick={() => window.print()}
                className="flex items-center gap-1.5 px-4 py-2 bg-reva-500 hover:bg-reva-600 text-white text-xs font-bold rounded-lg shadow-md"
              >
                <Printer className="w-4 h-4" /> Print Door Chart
              </button>
            </div>

            {/* Printable Container */}
            <div className="printable-card border-2 border-slate-800 p-6 rounded-xl bg-white text-slate-900 font-sans">
              {/* Header */}
              <div className="text-center border-b-2 border-slate-800 pb-4 mb-4">
                <h2 className="text-xl font-black tracking-wider uppercase font-serif">REVA UNIVERSITY</h2>
                <p className="text-xs font-bold uppercase tracking-widest text-slate-600">Office of the Controller of Examinations</p>
                <h3 className="text-sm font-bold mt-2 uppercase bg-slate-100 py-1 inline-block px-4 rounded">
                  Examination Room Seating Allotment Chart
                </h3>
              </div>

              {/* Meta Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs mb-4 p-3 bg-slate-50 border border-slate-300 rounded">
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">Block & Room:</span>
                  <strong className="text-sm font-black">{printChartData.room.block_name} - Room {printChartData.room.room_number}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">Subject:</span>
                  <strong>{printChartData.exam.subject_code} - {printChartData.exam.subject_name}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">Date & Time:</span>
                  <strong>{printChartData.exam.exam_date} ({printChartData.exam.timing})</strong>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">Occupancy:</span>
                  <strong>{printChartData.room.occupied_seats} / {printChartData.room.capacity} Candidates</strong>
                </div>
              </div>

              {/* Bench Grid Table */}
              <table className="w-full text-xs border border-slate-400 border-collapse">
                <thead>
                  <tr className="bg-slate-200 text-slate-900 font-bold uppercase text-[10px] border-b border-slate-400">
                    <th className="border border-slate-300 p-2 text-center w-24">Bench No.</th>
                    <th className="border border-slate-300 p-2">Seat A (Left Side)</th>
                    <th className="border border-slate-300 p-2">Seat B (Right Side)</th>
                  </tr>
                </thead>
                <tbody>
                  {printChartData.benches.map((b) => {
                    const seatA = b.seats.find((s) => s.seat_position === 'A');
                    const seatB = b.seats.find((s) => s.seat_position === 'B');
                    return (
                      <tr key={b.bench_number} className="border-b border-slate-300">
                        <td className="border border-slate-300 p-2 text-center font-bold bg-slate-50">
                          Bench {b.bench_number}
                        </td>
                        <td className="border border-slate-300 p-2">
                          {seatA ? (
                            <div>
                              <strong className="font-mono text-slate-900">{seatA.srn}</strong>
                              <span className="block text-slate-600 text-[11px]">{seatA.name} ({seatA.course})</span>
                            </div>
                          ) : (
                            <span className="text-slate-400 italic">-- Vacant --</span>
                          )}
                        </td>
                        <td className="border border-slate-300 p-2">
                          {seatB ? (
                            <div>
                              <strong className="font-mono text-slate-900">{seatB.srn}</strong>
                              <span className="block text-slate-600 text-[11px]">{seatB.name} ({seatB.course})</span>
                            </div>
                          ) : (
                            <span className="text-slate-400 italic">-- Vacant --</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {/* Signatures footer */}
              <div className="flex justify-between items-end mt-12 pt-4 text-xs font-bold border-t border-slate-300">
                <div>Room Invigilator Signature: __________________</div>
                <div>Chief Superintendent / COE: __________________</div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default SeatAllotmentViewer;
