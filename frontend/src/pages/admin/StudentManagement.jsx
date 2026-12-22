import React, { useState, useEffect } from 'react';
import { studentsApi } from '../../services/api';
import Modal from '../../components/Modal';
import { 
  Users, 
  UserPlus, 
  Upload, 
  Search, 
  Edit2, 
  Trash2, 
  Download, 
  CheckCircle2, 
  AlertCircle,
  FileSpreadsheet
} from 'lucide-react';

export const StudentManagement = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterCourse, setFilterCourse] = useState('');
  const [filterSem, setFilterSem] = useState('');
  
  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  
  // Form states
  const [formData, setFormData] = useState({
    srn: '',
    name: '',
    email: '',
    course: 'MCA',
    department: 'School of Computer Science and Applications',
    semester: 3,
    password: '',
    is_active: true
  });
  const [editingStudentId, setEditingStudentId] = useState(null);

  // Bulk Upload states
  const [bulkFile, setBulkFile] = useState(null);
  const [bulkResult, setBulkResult] = useState(null);
  const [bulkLoading, setBulkLoading] = useState(false);

  // Feedback notifications
  const [message, setMessage] = useState({ type: '', text: '' });

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (filterCourse) params.course = filterCourse;
      if (filterSem) params.semester = filterSem;
      
      const res = await studentsApi.getAll(params);
      setStudents(res.data);
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: 'Failed to fetch student records.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [search, filterCourse, filterSem]);

  const handleOpenAdd = () => {
    setFormData({
      srn: '',
      name: '',
      email: '',
      course: 'MCA',
      department: 'School of Computer Science and Applications',
      semester: 3,
      password: '',
      is_active: true
    });
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (st) => {
    setEditingStudentId(st.id);
    setFormData({
      srn: st.srn,
      name: st.name,
      email: st.email,
      course: st.course,
      department: st.department,
      semester: st.semester,
      password: '', // Leave blank unless changing
      is_active: st.is_active
    });
    setIsEditModalOpen(true);
  };

  const handleSaveStudent = async (e) => {
    e.preventDefault();
    try {
      if (isAddModalOpen) {
        await studentsApi.create(formData);
        setMessage({ type: 'success', text: `Student ${formData.srn} registered successfully.` });
        setIsAddModalOpen(false);
      } else {
        const updatePayload = {
          name: formData.name,
          email: formData.email,
          course: formData.course,
          department: formData.department,
          semester: Number(formData.semester),
          is_active: formData.is_active
        };
        if (formData.password) updatePayload.password = formData.password;
        await studentsApi.update(editingStudentId, updatePayload);
        setMessage({ type: 'success', text: `Student ${formData.srn} updated successfully.` });
        setIsEditModalOpen(false);
      }
      fetchStudents();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.detail || 'Operation failed.' });
    }
  };

  const handleDeleteStudent = async (id, srn) => {
    if (!window.confirm(`Are you sure you want to permanently delete student '${srn}' and their portal login?`)) return;
    try {
      await studentsApi.delete(id);
      setMessage({ type: 'success', text: `Student ${srn} deleted successfully.` });
      fetchStudents();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.detail || 'Delete failed.' });
    }
  };

  const handleBulkUploadSubmit = async (e) => {
    e.preventDefault();
    if (!bulkFile) {
      alert('Please select a CSV or Excel (.xlsx) file first.');
      return;
    }
    const data = new FormData();
    data.append('file', bulkFile);
    try {
      setBulkLoading(true);
      setBulkResult(null);
      const res = await studentsApi.bulkUpload(data);
      setBulkResult(res.data);
      fetchStudents();
      setMessage({ 
        type: 'success', 
        text: `Bulk upload completed: ${res.data.successfully_added} of ${res.data.total_processed} students added.` 
      });
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.detail || 'Bulk upload failed.' });
    } finally {
      setBulkLoading(false);
    }
  };

  const downloadSampleCsv = () => {
    const csvContent = "data:text/csv;charset=utf-8," + 
      "SRN,Name,Email,Course,Department,Semester,Password\n" +
      "R23MCA091,Manoj Kumar,manoj.k@reva.edu.in,MCA,School of Computer Science and Applications,3,password123\n" +
      "R23MCA092,Sneha Reddy,sneha.r@reva.edu.in,MCA,School of Computer Science and Applications,3,password123\n";
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "reva_students_template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Users className="w-6 h-6 text-reva-500" />
            Student Account Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Create, update, deactivate students or upload batches via CSV/Excel
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setBulkResult(null);
              setBulkFile(null);
              setIsBulkModalOpen(true);
            }}
            className="flex items-center gap-2 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 transition-colors"
          >
            <Upload className="w-4 h-4" />
            Bulk Upload CSV/Excel
          </button>
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-2 px-4 py-2 bg-reva-500 hover:bg-reva-600 text-white text-xs font-bold rounded-xl shadow-md shadow-reva-500/20 transition-all transform active:scale-95"
          >
            <UserPlus className="w-4 h-4" />
            Add New Student
          </button>
        </div>
      </div>

      {/* Alert Notification */}
      {message.text && (
        <div className={`p-4 rounded-xl text-xs sm:text-sm flex items-center justify-between gap-2 ${
          message.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-800 border border-red-200'
        }`}>
          <div className="flex items-center gap-2">
            {message.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> : <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />}
            <span>{message.text}</span>
          </div>
          <button onClick={() => setMessage({ type: '', text: '' })} className="font-bold text-xs uppercase opacity-60 hover:opacity-100">
            Dismiss
          </button>
        </div>
      )}

      {/* Search and Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search by Student SRN or Full Name..."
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

      {/* Students Data Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Registered Examinees ({students.length})
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                <th className="py-3 px-4">SRN</th>
                <th className="py-3 px-4">Student Name</th>
                <th className="py-3 px-4">Course & Sem</th>
                <th className="py-3 px-4">Email Address</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
              {loading ? (
                <tr>
                  <td colSpan="6" className="py-8 text-center text-slate-400">
                    <div className="inline-block w-6 h-6 border-2 border-reva-500 border-t-transparent rounded-full animate-spin mb-2"></div>
                    <div>Loading students...</div>
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-8 text-center text-slate-400 italic">
                    No student records match the search filter.
                  </td>
                </tr>
              ) : (
                students.map((st) => (
                  <tr key={st.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-slate-900">
                      {st.srn}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800">
                      {st.name}
                    </td>
                    <td className="py-3 px-4 text-slate-600">
                      <span className="font-medium text-slate-800">{st.course}</span> - Sem {st.semester}
                    </td>
                    <td className="py-3 px-4 text-slate-500 font-mono text-xs">
                      {st.email}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                        st.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                      }`}>
                        {st.is_active ? 'Active' : 'Deactivated'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleOpenEdit(st)}
                          className="p-1.5 text-slate-500 hover:text-reva-600 hover:bg-slate-100 rounded-lg transition-colors"
                          title="Edit student"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteStudent(st.id, st.srn)}
                          className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete student"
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

      {/* Modal: Add or Edit Student */}
      <Modal
        isOpen={isAddModalOpen || isEditModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setIsEditModalOpen(false);
        }}
        title={isAddModalOpen ? "Register New Student Account" : `Edit Student (${formData.srn})`}
      >
        <form onSubmit={handleSaveStudent} className="space-y-4 text-xs sm:text-sm">
          {isAddModalOpen && (
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Student SRN *</label>
              <input
                type="text"
                required
                value={formData.srn}
                onChange={(e) => setFormData({ ...formData, srn: e.target.value.toUpperCase() })}
                placeholder="e.g. R23MCA050"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-reva-500"
              />
            </div>
          )}

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Full Name *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Ramesh Kumar"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-reva-500"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Email Address *</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="e.g. ramesh.k@reva.edu.in"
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

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Department</label>
            <input
              type="text"
              required
              value={formData.department}
              onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-reva-500"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              {isAddModalOpen ? "Account Password *" : "Reset Password (leave empty to keep unchanged)"}
            </label>
            <input
              type="password"
              required={isAddModalOpen}
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder={isAddModalOpen ? "Min 4 characters" : "New password (optional)"}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-reva-500"
            />
          </div>

          {isEditModalOpen && (
            <div className="flex items-center gap-2 pt-2">
              <input
                type="checkbox"
                id="is_active"
                checked={formData.is_active}
                onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                className="h-4 w-4 text-reva-600 focus:ring-reva-500 rounded border-slate-300"
              />
              <label htmlFor="is_active" className="text-slate-700 font-medium">
                Student Account Active
              </label>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => {
                setIsAddModalOpen(false);
                setIsEditModalOpen(false);
              }}
              className="px-4 py-2 border border-slate-300 text-slate-600 hover:bg-slate-50 font-semibold rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-reva-500 hover:bg-reva-600 text-white font-bold rounded-lg shadow-md transition-colors"
            >
              {isAddModalOpen ? "Create Student" : "Save Changes"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Bulk Upload CSV / Excel */}
      <Modal
        isOpen={isBulkModalOpen}
        onClose={() => setIsBulkModalOpen(false)}
        title="Bulk Upload Students (CSV / Excel)"
        maxWidth="max-w-xl"
      >
        <div className="space-y-4 text-xs sm:text-sm">
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-blue-900 text-xs">
            <p className="font-semibold mb-1">File Format Requirements:</p>
            <p>Upload a .csv or .xlsx file containing columns: <strong>SRN, Name, Email, Course, Department, Semester, Password</strong>.</p>
            <p className="mt-1">Students will automatically be provisioned with user login accounts.</p>
          </div>

          <div className="flex justify-between items-center py-2">
            <span className="text-slate-600">Need a sample template?</span>
            <button
              type="button"
              onClick={downloadSampleCsv}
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
                {bulkLoading ? 'Uploading & Parsing...' : 'Upload & Process File'}
              </button>
            </div>
          </form>
        </div>
      </Modal>
    </div>
  );
};

export default StudentManagement;
