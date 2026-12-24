import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useConfirm } from '../../context/ConfirmContext';
import { createAnomaly, updateAnomaly, deleteAnomaly } from '../../services/api';

export default function AnomaliesView({ anomalies, missions, satellites, onRefresh, onViewDetails }) {
  const { isAdmin } = useAuth();
  const { showToast } = useToast();
  const { confirm } = useConfirm();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAnomaly, setEditingAnomaly] = useState(null);
  const [formData, setFormData] = useState({
    anomaly_type: '',
    severity: 'Medium',
    description: '',
    is_resolved: 0,
    mission_id: '',
    satellite_id: '',
  });

  const handleOpenAdd = () => {
    setEditingAnomaly(null);
    setFormData({
      anomaly_type: '',
      severity: 'Medium',
      description: '',
      is_resolved: 0,
      mission_id: missions[0]?.mission_id || '',
      satellite_id: satellites[0]?.satellite_id || '',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = async (anomaly) => {
    const confirmed = await confirm({
      title: 'Confirm Edit Anomaly',
      message: `Are you sure you want to edit anomaly #${anomaly.anomaly_id} (${anomaly.anomaly_type})?`,
      confirmText: 'Edit Anomaly',
      variant: 'primary',
    });
    if (!confirmed) return;

    setEditingAnomaly(anomaly);
    setFormData({
      anomaly_type: anomaly.anomaly_type || '',
      severity: anomaly.severity || 'Medium',
      description: anomaly.description || '',
      is_resolved: anomaly.is_resolved ? 1 : 0,
      mission_id: anomaly.mission_id || '',
      satellite_id: anomaly.satellite_id || '',
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id, type) => {
    const confirmed = await confirm({
      title: 'Confirm Delete Anomaly',
      message: `Are you sure you want to delete anomaly #${id} (${type})? This action cannot be undone.`,
      confirmText: 'Delete',
      variant: 'danger',
    });
    if (!confirmed) return;
    try {
      await deleteAnomaly(id);
      showToast('Anomaly deleted successfully', 'success');
      onRefresh();
    } catch (err) {
      showToast(err.message || 'Error deleting anomaly', 'error');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const confirmed = await confirm({
      title: editingAnomaly ? 'Confirm Save Changes' : 'Confirm Save Anomaly',
      message: editingAnomaly
        ? `Are you sure you want to save changes to anomaly "${formData.anomaly_type}"?`
        : `Are you sure you want to save new anomaly "${formData.anomaly_type}"?`,
      confirmText: editingAnomaly ? 'Save Changes' : 'Save Anomaly',
      variant: 'success',
    });
    if (!confirmed) return;
    try {
      if (editingAnomaly) {
        await updateAnomaly(editingAnomaly.anomaly_id, formData);
        showToast('Anomaly updated successfully', 'success');
      } else {
        await createAnomaly(formData);
        showToast('Anomaly recorded successfully', 'success');
      }
      setIsModalOpen(false);
      onRefresh();
    } catch (err) {
      showToast(err.message || 'Error saving anomaly', 'error');
    }
  };

  const getSeverityBadge = (severity) => {
    const s = (severity || '').toLowerCase();
    if (s === 'critical') {
      return 'bg-red-50 text-red-600 border border-red-200';
    }
    if (s === 'high') {
      return 'bg-orange-50 text-orange-600 border border-orange-200';
    }
    if (s === 'medium') {
      return 'bg-amber-50 text-amber-600 border border-amber-200';
    }
    return 'bg-emerald-50 text-emerald-600 border border-emerald-200';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Anomalies</h2>
          <p className="text-sm text-slate-500 mt-0.5">Hardware and telemetry incident tracking and resolutions</p>
        </div>
        {isAdmin && (
          <button
            onClick={handleOpenAdd}
            className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-medium rounded-lg text-sm shadow-sm transition-all duration-150 flex items-center space-x-1.5"
          >
            <span>+</span>
            <span>Add Anomaly</span>
          </button>
        )}
      </div>

      {(!anomalies || anomalies.length === 0) ? (
        <div className="text-center py-16 bg-white rounded-xl border border-slate-200 shadow-sm">
          <div className="text-4xl mb-3">⚠️</div>
          <p className="text-slate-600 font-medium">No anomalies recorded</p>
          <p className="text-sm text-slate-400 mt-1">System is nominal across all telemetry and missions.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {anomalies.map((anom) => (
            <div
              key={anom.anomaly_id}
              className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col p-5"
            >
              <div className="flex items-center justify-between mb-3">
                <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${getSeverityBadge(anom.severity)}`}>
                  {anom.severity || 'Low'}
                </span>
                <span
                  className={`text-xs px-2 py-0.5 rounded font-medium ${
                    anom.is_resolved
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-rose-50 text-rose-700'
                  }`}
                >
                  {anom.is_resolved ? '✓ Resolved' : '● Unresolved'}
                </span>
              </div>

              <h3 className="font-bold text-lg text-slate-800 mb-2">{anom.anomaly_type}</h3>
              <p className="text-sm text-slate-600 mb-4 line-clamp-3 flex-1">
                {anom.description || 'No detailed incident description provided.'}
              </p>

              <div className="space-y-1 text-xs text-slate-500 mb-4 pt-2 border-t border-slate-100">
                <div className="flex justify-between">
                  <span>Detected:</span>
                  <span className="font-medium text-slate-700">
                    {anom.detected_at ? new Date(anom.detected_at).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
                {anom.satellite_id && (
                  <div className="flex justify-between">
                    <span>Satellite ID:</span>
                    <span className="font-medium text-slate-700">#{anom.satellite_id}</span>
                  </div>
                )}
                {anom.mission_id && (
                  <div className="flex justify-between">
                    <span>Mission ID:</span>
                    <span className="font-medium text-slate-700">#{anom.mission_id}</span>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <button
                  onClick={() => onViewDetails(anom)}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium rounded transition-colors"
                >
                  Investigate
                </button>
                {isAdmin && (
                  <div className="flex items-center space-x-1.5">
                    <button
                      onClick={() => handleOpenEdit(anom)}
                      className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 text-xs font-medium rounded transition-colors"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(anom.anomaly_id, anom.anomaly_type)}
                      className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-medium rounded transition-colors"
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
                {editingAnomaly ? 'Edit Anomaly' : 'Add Anomaly'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white text-2xl font-light"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Anomaly Type *
                </label>
                <input
                  type="text"
                  required
                  value={formData.anomaly_type}
                  onChange={(e) => setFormData({ ...formData, anomaly_type: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  placeholder="e.g. Star Sensor Degraded, Battery Overheat"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Severity *
                  </label>
                  <select
                    value={formData.severity}
                    onChange={(e) => setFormData({ ...formData, severity: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Resolution Status
                  </label>
                  <select
                    value={formData.is_resolved}
                    onChange={(e) => setFormData({ ...formData, is_resolved: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  >
                    <option value={0}>Unresolved</option>
                    <option value={1}>Resolved</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  placeholder="Provide details about the incident, symptoms, and mitigation steps..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Associated Mission
                  </label>
                  <select
                    value={formData.mission_id}
                    onChange={(e) => setFormData({ ...formData, mission_id: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  >
                    <option value="">None / Unassigned</option>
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
                  {editingAnomaly ? 'Update Anomaly' : 'Create Anomaly'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
