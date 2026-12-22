import React, { useState, useEffect } from 'react';
import { examsApi } from '../../services/api';
import Modal from '../../components/Modal';
import { 
  CalendarDays, 
  Plus, 
  Upload, 
  Search, 
  Edit2, 
  Trash2, 
  Clock, 
  BookOpen, 
  CheckCircle2, 
  AlertCircle,
  FileSpreadsheet,
  Download
} from 'lucide-react';

export const TimetableManagement = () => {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterCourse, setFilterCourse] = useState('');
  const [filterSem, setFilterSem] = useState('');

  // Modals
  const [isExamModalOpen, setIsExamModalOpen] = useState(false);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [editingExamId, setEditingExamId] = useState(null);

  // Forms
  const [formData, setFormData] = useState({
    name: 'MCA 3rd Semester End Examinations Dec 2026',
    course: 'MCA',
    semester: 3,
    subject_name: '',
    subject_code: '',
    exam_date: '',
    start_time: '09:30 AM',
    end_time: '12:30 PM',
    session: 'Morning',
    is_published: true
  });

  // Bulk Upload
  const [bulkFile, setBulkFile] = useState(null);
  const [bulkResult, setBulkResult] = useState(null);
  const [bulkLoading, setBulkLoading] = useState(false);

  const [message, setMessage] = useState({ type: '', text: '' });

  const fetchExams = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (filterCourse) params.course = filterCourse;
      if (filterSem) params.semester = filterSem;

      const res = await examsApi.getAll(params);
      setExams(res.data);
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: 'Failed to load examination timetable.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExams();
  }, [search, filterCourse, filterSem]);

  const handleOpenAdd = () => {
    setEditingExamId(null);
    setFormData({
      name: 'MCA 3rd Semester End Examinations Dec 2026',
      course: 'MCA',
      semester: 3,
      subject_name: '',
      subject_code: '',
      exam_date: '',
      start_time: '09:30 AM',
      end_time: '12:30 PM',
      session: 'Morning',
      is_published: true
    });
    setIsExamModalOpen(true);
  };

  const handleOpenEdit = (ex) => {
    setEditingExamId(ex.id);
    setFormData({
      name: ex.name,
      course: ex.course,
      semester: ex.semester,
      subject_name: ex.subject_name,
      subject_code: ex.subject_code,
      exam_date: ex.exam_date,
      start_time: ex.start_time,
      end_time: ex.end_time,
      session: ex.session,
      is_published: ex.is_published
    });
    setIsExamModalOpen(true);
  };

  const handleSaveExam = async (e) => {
    e.preventDefault();
    try {
      if (editingExamId) {
        await examsApi.update(editingExamId, formData);
        setMessage({ type: 'success', text: `Exam '${formData.subject_name}' updated successfully.` });
      } else {
        await examsApi.create(formData);
        setMessage({ type: 'success', text: `Exam '${formData.subject_name}' scheduled successfully.` });
      }
      setIsExamModalOpen(false);
      fetchExams();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.detail || 'Operation failed.' });
    }
  };

  const handleDeleteExam = async (ex) => {
    if (!window.confirm(`Delete examination '${ex.subject_name}' (${ex.subject_code})? Any existing seat allotments will also be deleted.`)) return;
    try {
      await examsApi.delete(ex.id);
      setMessage({ type: 'success', text: `Exam '${ex.subject_name}' removed.` });
      fetchExams();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.detail || 'Delete failed.' });
    }
  };

  const handleBulkUploadSubmit = async (e) => {
    e.preventDefault();
    if (!bulkFile) {
      alert('Please select a timetable CSV/Excel file first.');
      return;
    }
    const data = new FormData();
    data.append('file', bulkFile);
    try {
      setBulkLoading(true);
      setBulkResult(null);
      const res = await examsApi.bulkUpload(data);
      setBulkResult(res.data);
      fetchExams();
      setMessage({ 
        type: 'success', 
        text: `Timetable imported: ${res.data.successfully_added} of ${res.data.total_processed} exams added.` 
      });
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.detail || 'Bulk upload failed.' });
    } finally {
      setBulkLoading(false);
    }
  };

  const downloadSampleTimetableCsv = () => {
    const csvContent = "data:text/csv;charset=utf-8," + 
      "Exam Name,Course,Semester,Subject Name,Subject Code,Exam Date,Start Time,End Time,Session\n" +
      "MCA End Semester Exam,MCA,3,Information Security and Cryptography,23MCA305,2026-12-24,09:30 AM,12:30 PM,Morning\n" +
      "MCA End Semester Exam,MCA,3,Big Data Analytics,23MCA306,2026-12-27,09:30 AM,12:30 PM,Morning\n";
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "reva_timetable_template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <CalendarDays className="w-6 h-6 text-reva-500" />
            Examination Timetable Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Publish and manage semester examination schedules and course papers
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => {
              setBulkResult(null);
              setBulkFile(null);
              setIsBulkModalOpen(true);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 transition-colors"
          >
            <Upload className="w-4 h-4" />
            Bulk Upload CSV
          </button>
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-1.5 px-4 py-2 bg-reva-500 hover:bg-reva-600 text-white text-xs font-bold rounded-xl shadow-md shadow-reva-500/20 transition-all transform active:scale-95"
          >
            <Plus className="w-4 h-4" />
            Schedule New Exam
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

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search by Subject Name, Subject Code, or Examination Title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-reva-500"
          />
        </div>

        <div className="flex gap-2">
          <select
            value={filterCourse}
            onChange={(e) => setFilterCourse(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-reva-500"
          >
            <option value="">All Courses</option>
            <option value="MCA">MCA</option>
            <option value="B.Tech CSE">B.Tech CSE</option>
            <option value="B.Tech AI">B.Tech AI</option>
          </select>

          <select
            value={filterSem}
            onChange={(e) => setFilterSem(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-reva-500"
          >
            <option value="">All Semesters</option>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
              <option key={s} value={s}>Semester {s}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Examination Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                <th className="py-3 px-4">Date & Session</th>
                <th className="py-3 px-4">Course & Sem</th>
                <th className="py-3 px-4">Subject Name</th>
                <th className="py-3 px-4">Code</th>
                <th className="py-3 px-4">Timing</th>
                <th className="py-3 px-4">Allotment</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
              {loading ? (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-slate-400">
                    <div className="inline-block w-6 h-6 border-2 border-reva-500 border-t-transparent rounded-full animate-spin mb-2"></div>
                    <div>Loading timetables...</div>
                  </td>
                </tr>
              ) : exams.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-slate-400 italic">
                    No examination records found. Click "Schedule New Exam" above.
                  </td>
                </tr>
              ) : (
                exams.map((ex) => (
                  <tr key={ex.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{ex.exam_date}</div>
                      <span className="text-[10px] font-semibold uppercase text-reva-600 bg-reva-50 px-1.5 py-0.5 rounded">
                        {ex.session}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-700">
                      {ex.course} - Sem {ex.semester}
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {ex.subject_name}
                      <div className="text-[11px] text-slate-400 font-normal">{ex.name}</div>
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-slate-800">
                      {ex.subject_code}
                    </td>
                    <td className="py-3 px-4 text-slate-600 flex items-center gap-1.5 pt-4">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>{ex.start_time} - {ex.end_time}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                        ex.allotted_count > 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {ex.allotted_count > 0 ? `${ex.allotted_count} Seats Assigned` : 'Not Allocated'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleOpenEdit(ex)}
                          className="p-1.5 text-slate-500 hover:text-reva-600 hover:bg-slate-100 rounded-lg"
                          title="Edit Exam"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteExam(ex)}
                          className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg"
                          title="Delete Exam"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Schedule or Edit Exam */}
      <Modal
        isOpen={isExamModalOpen}
        onClose={() => setIsExamModalOpen(false)}
        title={editingExamId ? "Edit Examination Schedule" : "Schedule New Examination"}
      >
        <form onSubmit={handleSaveExam} className="space-y-4 text-xs sm:text-sm">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Examination Title *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-reva-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Course</label>
              <input
                type="text"
                required
                value={formData.course}
                onChange={(e) => setFormData({ ...formData, course: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-reva-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Semester</label>
              <select
                value={formData.semester}
                onChange={(e) => setFormData({ ...formData, semester: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-reva-500"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                  <option key={s} value={s}>Semester {s}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">Subject Name *</label>
              <input
                type="text"
                required
                value={formData.subject_name}
                onChange={(e) => setFormData({ ...formData, subject_name: e.target.value })}
                placeholder="e.g. Database Management Systems"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-reva-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Subject Code *</label>
              <input
                type="text"
                required
                value={formData.subject_code}
                onChange={(e) => setFormData({ ...formData, subject_code: e.target.value.toUpperCase() })}
                placeholder="23MCA301"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-reva-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Exam Date *</label>
              <input
                type="date"
                required
                value={formData.exam_date}
                onChange={(e) => setFormData({ ...formData, exam_date: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-reva-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Session</label>
              <select
                value={formData.session}
                onChange={(e) => setFormData({ ...formData, session: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-reva-500"
              >
                <option value="Morning">Morning Session</option>
                <option value="Afternoon">Afternoon Session</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Start Time</label>
              <input
                type="text"
                value={formData.start_time}
                onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                placeholder="09:30 AM"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-reva-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">End Time</label>
              <input
                type="text"
                value={formData.end_time}
                onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
                placeholder="12:30 PM"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-reva-500"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsExamModalOpen(false)}
              className="px-4 py-2 border border-slate-300 text-slate-600 hover:bg-slate-50 font-semibold rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-reva-500 hover:bg-reva-600 text-white font-bold rounded-lg shadow-md transition-colors"
            >
              Save Examination
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Bulk Upload Timetable */}
      <Modal
        isOpen={isBulkModalOpen}
        onClose={() => setIsBulkModalOpen(false)}
        title="Bulk Upload Timetable (CSV / Excel)"
        maxWidth="max-w-xl"
      >
        <div className="space-y-4 text-xs sm:text-sm">
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-blue-900 text-xs">
            <p className="font-semibold mb-1">Timetable Upload Format:</p>
            <p>Columns: <strong>Exam Name, Course, Semester, Subject Name, Subject Code, Exam Date, Start Time, End Time, Session</strong></p>
          </div>

          <div className="flex justify-between items-center py-2">
            <span className="text-slate-600">Need a sample timetable template?</span>
            <button
              type="button"
              onClick={downloadSampleTimetableCsv}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-semibold border border-slate-300"
            >
              <Download className="w-3.5 h-3.5" /> Download Sample CSV
            </button>
          </div>

          <form onSubmit={handleBulkUploadSubmit} className="space-y-4">
            <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center hover:border-reva-500 transition-colors">
              <FileSpreadsheet className="w-10 h-10 text-slate-400 mx-auto mb-2" />
              <input
                type="file"
                accept=".csv, .xlsx, .xls"
                onChange={(e) => setBulkFile(e.target.files[0])}
                className="block w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-reva-50 file:text-reva-700 hover:file:bg-reva-100 cursor-pointer"
              />
            </div>

            {bulkResult && (
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <div className="flex items-center justify-between font-bold">
                  <span>Processed: {bulkResult.total_processed}</span>
                  <span className="text-emerald-600">Added: {bulkResult.successfully_added}</span>
                </div>
                {bulkResult.errors && bulkResult.errors.length > 0 && (
                  <div className="mt-2 max-h-32 overflow-y-auto text-xs text-red-600 space-y-1">
                    <p className="font-bold">Errors / Warnings:</p>
                    {bulkResult.errors.map((err, idx) => (
                      <p key={idx}>• {err}</p>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsBulkModalOpen(false)}
                className="px-4 py-2 border border-slate-300 text-slate-600 hover:bg-slate-50 font-semibold rounded-lg"
              >
                Close
              </button>
              <button
                type="submit"
                disabled={bulkLoading || !bulkFile}
                className="px-5 py-2 bg-reva-500 hover:bg-reva-600 text-white font-bold rounded-lg shadow-md transition-colors disabled:opacity-50"
              >
                {bulkLoading ? 'Uploading & Parsing...' : 'Import Timetable'}
              </button>
            </div>
          </form>
        </div>
      </Modal>
    </div>
  );
};

export default TimetableManagement;
