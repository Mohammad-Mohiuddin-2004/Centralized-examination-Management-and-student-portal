import React, { useState, useEffect } from 'react';
import { blocksApi } from '../../services/api';
import Modal from '../../components/Modal';
import revaBlockImg from '../../assets/reva_block.jpg';
import { 
  Building2, 
  Plus, 
  DoorClosed, 
  Armchair, 
  Edit2, 
  Trash2, 
  CheckCircle2, 
  AlertCircle,
  Users
} from 'lucide-react';

export const BlockManagement = () => {
  const [blocks, setBlocks] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [selectedBlockId, setSelectedBlockId] = useState(null);
  const [loading, setLoading] = useState(true);

  // Modals
  const [isBlockModalOpen, setIsBlockModalOpen] = useState(false);
  const [isRoomModalOpen, setIsRoomModalOpen] = useState(false);
  const [editingBlock, setEditingBlock] = useState(null);
  const [editingRoom, setEditingRoom] = useState(null);

  // Forms
  const [blockForm, setBlockForm] = useState({ name: '', description: '' });
  const [roomForm, setRoomForm] = useState({
    block_id: '',
    room_number: '',
    total_benches: 20,
    students_per_bench: 2,
    is_active: true
  });

  const [message, setMessage] = useState({ type: '', text: '' });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [bRes, rRes] = await Promise.all([
        blocksApi.getBlocks(),
        blocksApi.getRooms()
      ]);
      setBlocks(bRes.data);
      setRooms(rRes.data);
      if (bRes.data.length > 0 && !selectedBlockId) {
        setSelectedBlockId(bRes.data[0].id);
      }
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: 'Failed to load block and room configurations.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Block handlers
  const handleOpenAddBlock = () => {
    setEditingBlock(null);
    setBlockForm({ name: '', description: '' });
    setIsBlockModalOpen(true);
  };

  const handleOpenEditBlock = (b) => {
    setEditingBlock(b);
    setBlockForm({ name: b.name, description: b.description || '' });
    setIsBlockModalOpen(true);
  };

  const handleSaveBlock = async (e) => {
    e.preventDefault();
    try {
      if (editingBlock) {
        await blocksApi.updateBlock(editingBlock.id, blockForm);
        setMessage({ type: 'success', text: `Block '${blockForm.name}' updated.` });
      } else {
        await blocksApi.createBlock(blockForm);
        setMessage({ type: 'success', text: `Block '${blockForm.name}' created.` });
      }
      setIsBlockModalOpen(false);
      fetchData();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.detail || 'Block operation failed.' });
    }
  };

  const handleDeleteBlock = async (b) => {
    if (!window.confirm(`Delete examination block '${b.name}' and all associated rooms?`)) return;
    try {
      await blocksApi.deleteBlock(b.id);
      setMessage({ type: 'success', text: `Block '${b.name}' deleted.` });
      if (selectedBlockId === b.id) setSelectedBlockId(null);
      fetchData();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.detail || 'Delete failed.' });
    }
  };

  // Room handlers
  const handleOpenAddRoom = (blockId) => {
    setEditingRoom(null);
    setRoomForm({
      block_id: blockId || selectedBlockId,
      room_number: '',
      total_benches: 20,
      students_per_bench: 2,
      is_active: true
    });
    setIsRoomModalOpen(true);
  };

  const handleOpenEditRoom = (r) => {
    setEditingRoom(r);
    setRoomForm({
      block_id: r.block_id,
      room_number: r.room_number,
      total_benches: r.total_benches,
      students_per_bench: r.students_per_bench,
      is_active: r.is_active
    });
    setIsRoomModalOpen(true);
  };

  const handleSaveRoom = async (e) => {
    e.preventDefault();
    try {
      if (editingRoom) {
        await blocksApi.updateRoom(editingRoom.id, {
          room_number: roomForm.room_number,
          total_benches: Number(roomForm.total_benches),
          students_per_bench: Number(roomForm.students_per_bench),
          is_active: roomForm.is_active
        });
        setMessage({ type: 'success', text: `Room ${roomForm.room_number} updated.` });
      } else {
        await blocksApi.createRoom({
          block_id: Number(roomForm.block_id),
          room_number: roomForm.room_number,
          total_benches: Number(roomForm.total_benches),
          students_per_bench: Number(roomForm.students_per_bench)
        });
        setMessage({ type: 'success', text: `Room ${roomForm.room_number} added.` });
      }
      setIsRoomModalOpen(false);
      fetchData();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.detail || 'Room operation failed.' });
    }
  };

  const handleDeleteRoom = async (r) => {
    if (!window.confirm(`Delete room '${r.room_number}'?`)) return;
    try {
      await blocksApi.deleteRoom(r.id);
      setMessage({ type: 'success', text: `Room '${r.room_number}' removed.` });
      fetchData();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.detail || 'Delete failed.' });
    }
  };

  const currentBlock = blocks.find((b) => b.id === selectedBlockId) || blocks[0];
  const blockRooms = rooms.filter((r) => r.block_id === currentBlock?.id);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Building2 className="w-6 h-6 text-reva-500" />
            Examination Blocks & Room Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Configure examination venues, bench counts and seating capacities for REVA University
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleOpenAddBlock}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add New Block
          </button>
          {currentBlock && (
            <button
              onClick={() => handleOpenAddRoom(currentBlock.id)}
              className="flex items-center gap-1.5 px-4 py-2 bg-reva-500 hover:bg-reva-600 text-white text-xs font-bold rounded-xl shadow-md shadow-reva-500/20 transition-all transform active:scale-95"
            >
              <Plus className="w-4 h-4" />
              Add Room in {currentBlock.name}
            </button>
          )}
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

      {/* Block Selector Tabs */}
      <div className="flex gap-3 overflow-x-auto pb-2 border-b border-slate-200">
        {blocks.map((b) => (
          <div
            key={b.id}
            onClick={() => setSelectedBlockId(b.id)}
            className={`cursor-pointer px-4 py-3 rounded-xl border transition-all flex items-center gap-3 shrink-0 ${
              selectedBlockId === b.id
                ? 'bg-slate-900 text-white border-slate-900 shadow-md'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Building2 className={`w-5 h-5 ${selectedBlockId === b.id ? 'text-reva-400' : 'text-slate-400'}`} />
            <div>
              <div className="text-xs font-bold">{b.name}</div>
              <div className={`text-[10px] ${selectedBlockId === b.id ? 'text-slate-400' : 'text-slate-500'}`}>
                {b.room_count} Rooms • {b.total_capacity} Seats
              </div>
            </div>
            {selectedBlockId === b.id && (
              <div className="flex items-center gap-1 ml-2 border-l border-slate-700 pl-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpenEditBlock(b);
                  }}
                  className="p-1 hover:text-reva-400 rounded"
                  title="Edit Block"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteBlock(b);
                  }}
                  className="p-1 hover:text-red-400 rounded"
                  title="Delete Block"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Current Block Details and Room Cards */}
      {currentBlock ? (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm flex flex-col md:flex-row items-center">
            <div className="w-full md:w-56 h-36 md:h-auto self-stretch shrink-0 relative bg-slate-900 overflow-hidden">
              <img
                src={revaBlockImg}
                alt={currentBlock.name}
                className="w-full h-full object-cover opacity-90 hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-slate-950/70 to-transparent flex items-end p-3">
                <span className="text-[10px] font-bold text-white uppercase tracking-wider bg-reva-600/90 px-2 py-0.5 rounded">
                  REVA Exam Facility
                </span>
              </div>
            </div>

            <div className="p-5 flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4 w-full">
              <div>
                <h2 className="text-lg font-black text-slate-900">{currentBlock.name}</h2>
                <p className="text-xs text-slate-500 mt-0.5">{currentBlock.description || "Sir M. Visvesvaraya Block - Science & Technology Wing, REVA University"}</p>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-700 bg-slate-50 px-4 py-2.5 rounded-xl border border-slate-200/80">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Total Rooms</span>
                  <strong className="text-slate-900 text-sm font-black">{blockRooms.length}</strong>
                </div>
                <div className="border-l border-slate-200 pl-4">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Total Benches</span>
                  <strong className="text-slate-900 text-sm font-black">{blockRooms.reduce((acc, r) => acc + r.total_benches, 0)}</strong>
                </div>
                <div className="border-l border-slate-200 pl-4">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Block Capacity</span>
                  <strong className="text-reva-600 text-sm font-black">{currentBlock.total_capacity} Seats</strong>
                </div>
              </div>
            </div>
          </div>

          {/* Rooms Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {blockRooms.map((r) => (
              <div key={r.id} className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow relative">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="p-2.5 bg-reva-50 text-reva-600 rounded-lg border border-reva-100">
                      <DoorClosed className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-black text-slate-900 text-base">Room {r.room_number}</h3>
                      <span className="text-[10px] uppercase font-bold text-slate-400">{r.block_name}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEditRoom(r)}
                      className="p-1.5 text-slate-400 hover:text-reva-600 hover:bg-slate-100 rounded-lg"
                      title="Edit Room"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteRoom(r)}
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                      title="Delete Room"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Capacity stats */}
                <div className="space-y-2 py-2 border-t border-slate-100 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Total Benches:</span>
                    <strong className="text-slate-900">{r.total_benches} benches</strong>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Students / Bench:</span>
                    <strong className="text-slate-900">{r.students_per_bench} (Seat A & B)</strong>
                  </div>
                  <div className="flex justify-between pt-1 border-t border-slate-100">
                    <span className="font-bold text-slate-700">Seating Capacity:</span>
                    <span className="font-black text-reva-600 text-sm">{r.capacity} seats</span>
                  </div>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    r.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                  }`}>
                    {r.is_active ? 'Active for Exams' : 'Inactive'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-white p-12 text-center rounded-2xl border border-slate-200 text-slate-400 italic">
          No examination blocks available. Click "Add New Block" above to begin.
        </div>
      )}

      {/* Modal: Add or Edit Block */}
      <Modal
        isOpen={isBlockModalOpen}
        onClose={() => setIsBlockModalOpen(false)}
        title={editingBlock ? "Edit Examination Block" : "Add Examination Block"}
      >
        <form onSubmit={handleSaveBlock} className="space-y-4 text-xs sm:text-sm">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Block Name *</label>
            <input
              type="text"
              required
              value={blockForm.name}
              onChange={(e) => setBlockForm({ ...blockForm, name: e.target.value })}
              placeholder="e.g. SVB Block, C.V. Raman Block"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-reva-500"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Description / Location Details</label>
            <textarea
              rows="3"
              value={blockForm.description}
              onChange={(e) => setBlockForm({ ...blockForm, description: e.target.value })}
              placeholder="e.g. Sir M. Visvesvaraya Block, School of Computing"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-reva-500"
            />
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsBlockModalOpen(false)}
              className="px-4 py-2 border border-slate-300 text-slate-600 hover:bg-slate-50 font-semibold rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-reva-500 hover:bg-reva-600 text-white font-bold rounded-lg shadow-md transition-colors"
            >
              Save Block
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Add or Edit Room */}
      <Modal
        isOpen={isRoomModalOpen}
        onClose={() => setIsRoomModalOpen(false)}
        title={editingRoom ? `Edit Room ${editingRoom.room_number}` : `Add Room in ${currentBlock?.name}`}
      >
        <form onSubmit={handleSaveRoom} className="space-y-4 text-xs sm:text-sm">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Room Number *</label>
            <input
              type="text"
              required
              value={roomForm.room_number}
              onChange={(e) => setRoomForm({ ...roomForm, room_number: e.target.value })}
              placeholder="e.g. 420, 421, 101"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-reva-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Total Benches</label>
              <input
                type="number"
                min="1"
                max="200"
                required
                value={roomForm.total_benches}
                onChange={(e) => setRoomForm({ ...roomForm, total_benches: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-reva-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Students Per Bench</label>
              <select
                value={roomForm.students_per_bench}
                onChange={(e) => setRoomForm({ ...roomForm, students_per_bench: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-reva-500"
              >
                <option value="1">1 Student (Single)</option>
                <option value="2">2 Students (Seat A, B)</option>
                <option value="3">3 Students (Seat A, B, C)</option>
              </select>
            </div>
          </div>

          {/* Dynamic calculated capacity notice */}
          <div className="p-3 bg-reva-50 rounded-xl border border-reva-200 text-xs flex items-center justify-between">
            <span className="font-semibold text-slate-700">Calculated Seating Capacity:</span>
            <span className="font-black text-reva-700 text-base">
              {(Number(roomForm.total_benches) || 0) * (Number(roomForm.students_per_bench) || 2)} Seats
            </span>
          </div>

          {editingRoom && (
            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="room_active"
                checked={roomForm.is_active}
                onChange={(e) => setRoomForm({ ...roomForm, is_active: e.target.checked })}
                className="h-4 w-4 text-reva-600 focus:ring-reva-500 rounded border-slate-300"
              />
              <label htmlFor="room_active" className="text-slate-700 font-medium">
                Room is Active for Seat Allotment
              </label>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsRoomModalOpen(false)}
              className="px-4 py-2 border border-slate-300 text-slate-600 hover:bg-slate-50 font-semibold rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-reva-500 hover:bg-reva-600 text-white font-bold rounded-lg shadow-md transition-colors"
            >
              Save Room
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default BlockManagement;
