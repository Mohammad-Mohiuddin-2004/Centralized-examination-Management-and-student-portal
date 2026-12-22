import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { examsApi, blocksApi, allotmentsApi } from '../../services/api';
import Modal from '../../components/Modal';
import { 
  Cpu, 
  Sparkles, 
  Building2, 
  DoorClosed, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowRight, 
  Users, 
  Armchair,
  RefreshCw,
  Layers,
  FileText
} from 'lucide-react';

export const AutomaticSeatAllotment = () => {
  const [exams, setExams] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [selectedExamId, setSelectedExamId] = useState('');
  const [selectedRoomIds, setSelectedRoomIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  // Result and Confirmation state
  const [allotmentResult, setAllotmentResult] = useState(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmMessage, setConfirmMessage] = useState('');

  const fetchInitData = async () => {
    try {
      setLoading(true);
      const [eRes, rRes] = await Promise.all([
        examsApi.getAll(),
        blocksApi.getRooms()
      ]);
      setExams(eRes.data);
      const activeRooms = rRes.data.filter((r) => r.is_active);
      setRooms(activeRooms);
      // Select all rooms by default
      setSelectedRoomIds(activeRooms.map((r) => r.id));
      if (eRes.data.length > 0) {
        setSelectedExamId(eRes.data[0].id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInitData();
  }, []);

  const selectedExam = exams.find((e) => e.id === Number(selectedExamId));

  // Toggle room selection
  const handleToggleRoom = (roomId) => {
    if (selectedRoomIds.includes(roomId)) {
      setSelectedRoomIds(selectedRoomIds.filter((id) => id !== roomId));
    } else {
      setSelectedRoomIds([...selectedRoomIds, roomId]);
    }
  };

  const handleSelectAllRooms = () => {
    if (selectedRoomIds.length === rooms.length) {
      setSelectedRoomIds([]);
    } else {
      setSelectedRoomIds(rooms.map((r) => r.id));
    }
  };

  // Selected capacity
  const chosenRooms = rooms.filter((r) => selectedRoomIds.includes(r.id));
  const totalSelectedCapacity = chosenRooms.reduce((acc, r) => acc + (r.total_benches * r.students_per_bench), 0);
  const totalSelectedBenches = chosenRooms.reduce((acc, r) => acc + r.total_benches, 0);

  // Trigger Automatic Allotment
  const handleGenerate = async (force = false) => {
    if (!selectedExamId) {
      alert('Please select an examination first.');
      return;
    }
    if (selectedRoomIds.length === 0) {
      alert('Please select at least one examination room.');
      return;
    }

    try {
      setGenerating(true);
      const res = await allotmentsApi.generate({
        exam_id: Number(selectedExamId),
        room_ids: selectedRoomIds,
        force_regenerate: force
      });

      if (res.data.requires_confirmation) {
        setConfirmMessage(res.data.message);
        setShowConfirmModal(true);
      } else {
        setAllotmentResult(res.data);
        setShowConfirmModal(false);
        // Refresh exams list to reflect updated counts
        const updatedExams = await examsApi.getAll();
        setExams(updatedExams.data);
      }
    } catch (err) {
      alert(err.response?.data?.detail || 'Seat allotment algorithm failed.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-gradient-to-r from-reva-navy-900 via-reva-navy-800 to-reva-navy-900 rounded-2xl p-6 sm:p-8 text-white shadow-lg border border-slate-700 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-reva-500/15 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-reva-500/20 border border-reva-500/30 rounded-full text-reva-400 text-xs font-semibold uppercase tracking-wider mb-2">
            <Cpu className="w-4 h-4 text-reva-400" />
            Core Algorithm Engine
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            Automatic Examination Seat Allotment
          </h1>
          <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-3xl">
            Select an examination timetable paper and venue rooms. The Python engine automatically computes bench availability, checks simultaneous exam conflicts, and maps each student to Bench [N], Seat A or B without exceeding room capacity.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center text-slate-400">
          <div className="inline-block w-8 h-8 border-4 border-reva-500 border-t-transparent rounded-full animate-spin mb-2"></div>
          <div>Initializing Seat Allotment System...</div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column: Configuration Controls (2 cols) */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Step 1: Examination Selection */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 mb-3">
                <span className="w-6 h-6 rounded-full bg-reva-500 text-white flex items-center justify-center text-xs">1</span>
                <span>Select Target Examination Paper</span>
              </div>

              <div className="space-y-3">
                <select
                  value={selectedExamId}
                  onChange={(e) => {
                    setSelectedExamId(e.target.value);
                    setAllotmentResult(null);
                  }}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs sm:text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-reva-500"
                >
                  {exams.map((ex) => (
                    <option key={ex.id} value={ex.id}>
                      {ex.subject_code}: {ex.subject_name} ({ex.course} Sem {ex.semester}) — {ex.exam_date} ({ex.session})
                    </option>
                  ))}
                </select>

                {selectedExam && (
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">Course / Sem</span>
                      <strong className="text-slate-800">{selectedExam.course} - Sem {selectedExam.semester}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">Exam Date</span>
                      <strong className="text-slate-800">{selectedExam.exam_date}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">Session & Time</span>
                      <strong className="text-slate-800">{selectedExam.session} ({selectedExam.start_time})</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">Current Allotment</span>
                      <strong className={selectedExam.allotted_count > 0 ? "text-emerald-600 font-bold" : "text-amber-600 font-bold"}>
                        {selectedExam.allotted_count > 0 ? `${selectedExam.allotted_count} Seats Assigned` : 'None'}
                      </strong>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Step 2: Room Selection */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <span className="w-6 h-6 rounded-full bg-reva-500 text-white flex items-center justify-center text-xs">2</span>
                  <span>Select Examination Rooms & Venues</span>
                </div>
                <button
                  type="button"
                  onClick={handleSelectAllRooms}
                  className="text-xs font-semibold text-reva-600 hover:text-reva-700 underline"
                >
                  {selectedRoomIds.length === rooms.length ? "Deselect All" : "Select All Available"}
                </button>
              </div>

              <p className="text-xs text-slate-500 mb-4">
                The algorithm fills rooms in the sequence below until all eligible students are seated.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {rooms.map((r) => {
                  const isChecked = selectedRoomIds.includes(r.id);
                  return (
                    <div
                      key={r.id}
                      onClick={() => handleToggleRoom(r.id)}
                      className={`cursor-pointer p-3.5 rounded-xl border transition-all flex items-center justify-between ${
                        isChecked
                          ? 'bg-reva-50/70 border-reva-500/80 shadow-sm'
                          : 'bg-white border-slate-200 opacity-60 hover:opacity-100'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {}}
                          className="h-4 w-4 text-reva-600 focus:ring-reva-500 rounded border-slate-300"
                        />
                        <div>
                          <div className="text-xs font-bold text-slate-900">
                            Room {r.room_number}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {r.block_name} • {r.total_benches} benches
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="text-xs font-black text-reva-700">
                          {r.capacity} Seats
                        </span>
                        <span className="block text-[10px] text-slate-400">
                          ({r.students_per_bench} / bench)
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Trigger Button */}
            <div className="bg-slate-900 rounded-2xl p-6 text-white shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-bold text-sm sm:text-base">Ready to Run Allotment Engine?</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Selected Capacity: <strong className="text-reva-400">{totalSelectedCapacity} seats</strong> across {chosenRooms.length} room(s)
                </p>
              </div>

              <button
                type="button"
                disabled={generating || selectedRoomIds.length === 0}
                onClick={() => handleGenerate(false)}
                className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-reva-500 to-reva-600 hover:from-reva-600 hover:to-reva-500 text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-reva-500/30 transition-all transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {generating ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Allocating Benches...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Generate Automatic Seat Allotment</span>
                  </>
                )}
              </button>
            </div>

          </div>

          {/* Right Column: Seating Capacity Summary & Live Result */}
          <div className="space-y-6">
            
            {/* Live Seating Capacity Card */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <h3 className="font-bold text-sm text-slate-800 flex items-center gap-2">
                <Armchair className="w-4 h-4 text-reva-500" />
                Selected Venue Capacity
              </h3>

              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-500">Selected Rooms:</span>
                  <span className="font-bold text-slate-900">{chosenRooms.length} of {rooms.length}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-500">Total Benches:</span>
                  <span className="font-bold text-slate-900">{totalSelectedBenches} benches</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="text-slate-500">Students / Bench:</span>
                  <span className="font-bold text-slate-900">2 (Seat A, Seat B)</span>
                </div>
                <div className="flex justify-between pt-1">
                  <span className="font-bold text-slate-800">Total Capacity Available:</span>
                  <span className="font-black text-base text-reva-600">{totalSelectedCapacity} Seats</span>
                </div>
              </div>
            </div>

            {/* Allotment Engine Result Card */}
            {allotmentResult && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-md space-y-4 animate-fadeIn">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-black text-slate-900 text-sm">Allotment Summary</h3>
                    <p className="text-[11px] text-slate-400">Python Allocation Engine</p>
                  </div>
                </div>

                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 leading-relaxed font-medium">
                  {allotmentResult.message}
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100">
                    <span className="text-slate-400 text-[10px] uppercase font-bold block">Total Students</span>
                    <strong className="text-sm font-black text-slate-900">{allotmentResult.total_eligible}</strong>
                  </div>
                  <div className="p-2.5 bg-emerald-50 rounded-lg border border-emerald-100">
                    <span className="text-emerald-700 text-[10px] uppercase font-bold block">Allotted</span>
                    <strong className="text-sm font-black text-emerald-800">{allotmentResult.successfully_allotted}</strong>
                  </div>
                  <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-100">
                    <span className="text-slate-400 text-[10px] uppercase font-bold block">Rooms Used</span>
                    <strong className="text-sm font-black text-slate-900">{allotmentResult.rooms_used}</strong>
                  </div>
                  <div className="p-2.5 bg-blue-50 rounded-lg border border-blue-100">
                    <span className="text-blue-700 text-[10px] uppercase font-bold block">Remaining Cap</span>
                    <strong className="text-sm font-black text-blue-800">{allotmentResult.remaining_capacity}</strong>
                  </div>
                </div>

                {allotmentResult.unallocated_students > 0 && (
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <strong>Capacity Warning:</strong> {allotmentResult.unallocated_students} student(s) could not be seated due to insufficient room capacity. Add more rooms or benches.
                    </div>
                  </div>
                )}

                {/* Room Breakdown */}
                {allotmentResult.room_breakdown && allotmentResult.room_breakdown.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    <p className="text-xs font-bold text-slate-800">Room-wise Breakdown:</p>
                    <div className="space-y-1.5 max-h-48 overflow-y-auto">
                      {allotmentResult.room_breakdown.map((rb) => (
                        <div key={rb.room_id} className="p-2 bg-slate-50 rounded-lg text-xs flex justify-between items-center border border-slate-100">
                          <div>
                            <span className="font-bold text-slate-800">Room {rb.room_number}</span>
                            <span className="text-[10px] text-slate-500 block">{rb.benches_used} benches occupied</span>
                          </div>
                          <span className="font-bold text-emerald-700">
                            {rb.students_allotted} / {rb.capacity} seated
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <Link
                  to="/admin/allotments-view"
                  className="w-full flex items-center justify-center gap-2 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold shadow-md transition-colors"
                >
                  <FileText className="w-4 h-4" />
                  View Bench-wise Allotment Records
                </Link>
              </div>
            )}

          </div>

        </div>
      )}

      {/* Confirmation Modal for Overwriting Existing Allotments */}
      <Modal
        isOpen={showConfirmModal}
        onClose={() => setShowConfirmModal(false)}
        title="Regenerate Seat Allotment Confirmation"
        maxWidth="max-w-md"
      >
        <div className="space-y-4 text-xs sm:text-sm">
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Existing Allotments Detected!</p>
              <p className="mt-1 text-xs">{confirmMessage}</p>
            </div>
          </div>

          <p className="text-slate-600 text-xs">
            Confirming will delete previous seat positions for this examination paper and recompute sequential seat allocations from scratch.
          </p>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setShowConfirmModal(false)}
              className="px-4 py-2 border border-slate-300 text-slate-600 hover:bg-slate-50 font-semibold rounded-lg"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => handleGenerate(true)}
              className="px-5 py-2 bg-reva-600 hover:bg-reva-700 text-white font-bold rounded-lg shadow-md transition-colors"
            >
              Confirm & Regenerate
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AutomaticSeatAllotment;
