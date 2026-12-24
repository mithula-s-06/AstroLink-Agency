import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useConfirm } from '../../context/ConfirmContext';
import { createCrewLog, updateCrewLog, deleteCrewLog } from '../../services/api';

export default function CrewLogsView({ crewLogs, missions, satellites, onRefresh, onViewDetails }) {
  const { isAdmin } = useAuth();
  const { showToast } = useToast();
  const { confirm } = useConfirm();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLog, setEditingLog] = useState(null);
  const [formData, setFormData] = useState({
    mission_id: '',
    satellite_id: '',
    crew_member_name: '',
    crew_member_role: 'Flight Commander',
    log_date: new Date().toISOString().split('T')[0],
    log_time: '12:00',
    log_description: '',
    activity_type: 'Routine Check',
    duration_hours: 1,
  });

  const handleOpenAdd = () => {
    setEditingLog(null);
    setFormData({
      mission_id: missions[0]?.mission_id || '',
      satellite_id: '',
      crew_member_name: '',
      crew_member_role: 'Flight Commander',
      log_date: new Date().toISOString().split('T')[0],
      log_time: '12:00',
      log_description: '',
      activity_type: 'Routine Check',
      duration_hours: 1,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = async (log) => {
    const confirmed = await confirm({
      title: 'Confirm Edit Crew Log',
      message: `Are you sure you want to edit log #${log.log_id} by "${log.crew_member_name}"?`,
      confirmText: 'Edit Log',
      variant: 'primary',
    });
    if (!confirmed) return;

    setEditingLog(log);
    setFormData({
      mission_id: log.mission_id || missions[0]?.mission_id || '',
      satellite_id: log.satellite_id || '',
      crew_member_name: log.crew_member_name || '',
      crew_member_role: log.crew_member_role || '',
      log_date: log.log_date ? log.log_date.split('T')[0] : '',
      log_time: log.log_time || '',
      log_description: log.log_description || '',
      activity_type: log.activity_type || '',
      duration_hours: log.duration_hours || 1,
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id, name) => {
    const confirmed = await confirm({
      title: 'Confirm Delete Crew Log',
      message: `Are you sure you want to delete log #${id} by "${name}"? This action cannot be undone.`,
      confirmText: 'Delete',
      variant: 'danger',
    });
    if (!confirmed) return;
    try {
      await deleteCrewLog(id);
      showToast('Crew log deleted successfully', 'success');
      onRefresh();
    } catch (err) {
      showToast(err.message || 'Error deleting crew log', 'error');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const confirmed = await confirm({
      title: editingLog ? 'Confirm Save Changes' : 'Confirm Save Crew Log',
      message: editingLog
        ? `Are you sure you want to save changes to log entry for "${formData.crew_member_name}"?`
        : `Are you sure you want to save this new crew log for "${formData.crew_member_name}"?`,
      confirmText: editingLog ? 'Save Changes' : 'Save Log',
      variant: 'success',
    });
    if (!confirmed) return;
    try {
      if (editingLog) {
        await updateCrewLog(editingLog.log_id, formData);
        showToast('Crew log updated successfully', 'success');
      } else {
        await createCrewLog(formData);
        showToast('Crew log recorded successfully', 'success');
      }
      setIsModalOpen(false);
      onRefresh();
    } catch (err) {
      showToast(err.message || 'Error saving crew log', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Crew Logs</h2>
          <p className="text-sm text-slate-500 mt-0.5">Chronological mission reports and astronaut/operator activities</p>
        </div>
        {isAdmin && (
          <button
            onClick={handleOpenAdd}
            className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-medium rounded-lg text-sm shadow-sm transition-all duration-150 flex items-center space-x-1.5"
          >
            <span>+</span>
            <span>Add Crew Log</span>
          </button>
        )}
      </div>

      {(!crewLogs || crewLogs.length === 0) ? (
        <div className="text-center py-16 bg-white rounded-xl border border-slate-200 shadow-sm">
          <div className="text-4xl mb-3">📝</div>
          <p className="text-slate-600 font-medium">No crew logs found</p>
          <p className="text-sm text-slate-400 mt-1">Personnel have not submitted any mission logs yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {crewLogs.map((log) => (
            <div
              key={log.log_id}
              className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow duration-200 p-6 flex flex-col md:flex-row md:items-start justify-between gap-4"
            >
              <div className="flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-bold text-lg text-slate-800">
                    Log Entry — {log.crew_member_name || 'Anonymous Officer'}
                  </h3>
                  <span className="px-2.5 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 rounded-full text-xs font-semibold">
                    {log.crew_member_role || 'Specialist'}
                  </span>
                  <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-xs">
                    Entry #{log.log_id}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                  <span>📅 {log.log_date ? new Date(log.log_date).toLocaleDateString() : 'N/A'} {log.log_time ? `• ${log.log_time}` : ''}</span>
                  <span>⚙️ Activity: <strong className="text-slate-700">{log.activity_type || 'General'}</strong></span>
                  {log.duration_hours && <span>⏱️ Duration: <strong className="text-slate-700">{log.duration_hours}h</strong></span>}
                  {log.mission_id && <span>🚀 Mission ID: #{log.mission_id}</span>}
                  {log.satellite_id && <span>🛰️ Satellite ID: #{log.satellite_id}</span>}
                </div>

                <p className="text-sm text-slate-700 leading-relaxed pt-2 border-t border-slate-100">
                  {log.log_description || 'No description provided for this log entry.'}
                </p>
              </div>

              <div className="flex md:flex-col items-center gap-2 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100 justify-end shrink-0">
                <button
                  onClick={() => onViewDetails(log)}
                  className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium rounded transition-colors w-full text-center"
                >
                  View Details
                </button>
                {isAdmin && (
                  <div className="flex items-center gap-1.5 w-full">
                    <button
                      onClick={() => handleOpenEdit(log)}
                      className="flex-1 px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 text-xs font-medium rounded transition-colors text-center"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(log.log_id, log.crew_member_name)}
                      className="flex-1 px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-medium rounded transition-colors text-center"
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto text-white p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <h3 className="text-xl font-bold text-white">
                {editingLog ? 'Edit Crew Log' : 'Add Crew Log'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white text-2xl font-light"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Crew Member Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.crew_member_name}
                    onChange={(e) => setFormData({ ...formData, crew_member_name: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    placeholder="e.g. Neil Armstrong"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Role
                  </label>
                  <input
                    type="text"
                    value={formData.crew_member_role}
                    onChange={(e) => setFormData({ ...formData, crew_member_role: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    placeholder="e.g. Flight Commander"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Log Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.log_date}
                    onChange={(e) => setFormData({ ...formData, log_date: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Log Time
                  </label>
                  <input
                    type="time"
                    value={formData.log_time}
                    onChange={(e) => setFormData({ ...formData, log_time: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Activity Type
                  </label>
                  <input
                    type="text"
                    value={formData.activity_type}
                    onChange={(e) => setFormData({ ...formData, activity_type: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    placeholder="e.g. EVA, Trajectory Check"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Duration (hours)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    value={formData.duration_hours}
                    onChange={(e) => setFormData({ ...formData, duration_hours: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Associated Mission *
                  </label>
                  <select
                    required
                    value={formData.mission_id}
                    onChange={(e) => setFormData({ ...formData, mission_id: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  >
                    <option value="">Select a Mission</option>
                    {missions.map((m) => (
                      <option key={m.mission_id} value={m.mission_id}>
                        {m.mission_name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Associated Satellite
                  </label>
                  <select
                    value={formData.satellite_id}
                    onChange={(e) => setFormData({ ...formData, satellite_id: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  >
                    <option value="">None / Unassigned</option>
                    {satellites.map((s) => (
                      <option key={s.satellite_id} value={s.satellite_id}>
                        {s.satellite_name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Log Description
                </label>
                <textarea
                  rows={3}
                  value={formData.log_description}
                  onChange={(e) => setFormData({ ...formData, log_description: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  placeholder="Record observations, mission milestones, system status..."
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg shadow-sm transition-colors"
                >
                  {editingLog ? 'Update Log' : 'Create Log'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
