import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useConfirm } from '../../context/ConfirmContext';
import { createTelemetry, updateTelemetry, deleteTelemetry } from '../../services/api';

export default function TelemetryView({ telemetry, satellites, onRefresh, onViewDetails }) {
  const { isAdmin } = useAuth();
  const { showToast } = useToast();
  const { confirm } = useConfirm();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTelem, setEditingTelem] = useState(null);
  const [formData, setFormData] = useState({
    satellite_id: '',
    altitude: 408,
    velocity: 7660,
    battery_percentage: 95,
    cpu_temperature_celsius: 42,
    signal_strength_dbm: -75,
    link_quality_percentage: 98,
  });

  const handleOpenAdd = () => {
    setEditingTelem(null);
    setFormData({
      satellite_id: satellites[0]?.satellite_id || '',
      altitude: 408,
      velocity: 7660,
      battery_percentage: 95,
      cpu_temperature_celsius: 42,
      signal_strength_dbm: -75,
      link_quality_percentage: 98,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = async (telem) => {
    const confirmed = await confirm({
      title: 'Confirm Edit Telemetry',
      message: `Are you sure you want to edit telemetry packet #${telem.telemetry_id} for Satellite #${telem.satellite_id}?`,
      confirmText: 'Edit Telemetry',
      variant: 'primary',
    });
    if (!confirmed) return;

    setEditingTelem(telem);
    setFormData({
      satellite_id: telem.satellite_id || '',
      altitude: telem.altitude || '',
      velocity: telem.velocity || '',
      battery_percentage: telem.battery_percentage || '',
      cpu_temperature_celsius: telem.cpu_temperature_celsius || '',
      signal_strength_dbm: telem.signal_strength_dbm || '',
      link_quality_percentage: telem.link_quality_percentage || '',
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id, satId) => {
    const confirmed = await confirm({
      title: 'Confirm Delete Telemetry',
      message: `Are you sure you want to delete telemetry stream #${id} for Satellite #${satId}? This action cannot be undone.`,
      confirmText: 'Delete',
      variant: 'danger',
    });
    if (!confirmed) return;
    try {
      await deleteTelemetry(id);
      showToast('Telemetry data deleted successfully', 'success');
      onRefresh();
    } catch (err) {
      showToast(err.message || 'Error deleting telemetry', 'error');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const confirmed = await confirm({
      title: editingTelem ? 'Confirm Save Changes' : 'Confirm Save Telemetry',
      message: editingTelem
        ? `Are you sure you want to save changes to telemetry packet #${editingTelem.telemetry_id}?`
        : `Are you sure you want to save this new telemetry packet for Satellite #${formData.satellite_id}?`,
      confirmText: editingTelem ? 'Save Changes' : 'Save Telemetry',
      variant: 'success',
    });
    if (!confirmed) return;
    try {
      if (editingTelem) {
        const payload = { ...formData };
        delete payload.satellite_id; // prevent modifying satellite_id on update
        await updateTelemetry(editingTelem.telemetry_id, payload);
        showToast('Telemetry updated successfully', 'success');
      } else {
        await createTelemetry(formData);
        showToast('Telemetry packet registered successfully', 'success');
      }
      setIsModalOpen(false);
      onRefresh();
    } catch (err) {
      showToast(err.message || 'Error saving telemetry', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Telemetry Data</h2>
          <p className="text-sm text-slate-500 mt-0.5">Real-time downlink orbital, power, and thermal statistics</p>
        </div>
        {isAdmin && (
          <button
            onClick={handleOpenAdd}
            className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-medium rounded-lg text-sm shadow-sm transition-all duration-150 flex items-center space-x-1.5"
          >
            <span>+</span>
            <span>Add Telemetry</span>
          </button>
        )}
      </div>

      {(!telemetry || telemetry.length === 0) ? (
        <div className="text-center py-16 bg-white rounded-xl border border-slate-200 shadow-sm">
          <div className="text-4xl mb-3">📈</div>
          <p className="text-slate-600 font-medium">No telemetry packets received</p>
          <p className="text-sm text-slate-400 mt-1">Configure satellites to begin logging periodic downlinks.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {telemetry.map((item) => (
            <div
              key={item.telemetry_id}
              className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col p-5"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="font-bold text-slate-800 text-base">
                  🛰️ Satellite #{item.satellite_id}
                </span>
                <span className="text-xs px-2.5 py-0.5 rounded-full font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Live Downlink
                </span>
              </div>

              <div className="space-y-2.5 text-sm text-slate-600 mb-4 flex-1">
                <div className="flex justify-between items-center py-1 border-b border-slate-100">
                  <span className="text-slate-400">Altitude:</span>
                  <span className="font-semibold text-slate-800">{item.altitude || 'N/A'} km</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-slate-100">
                  <span className="text-slate-400">Velocity:</span>
                  <span className="font-semibold text-slate-800">{item.velocity || 'N/A'} m/s</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-slate-100">
                  <span className="text-slate-400">CPU Temperature:</span>
                  <span className="font-semibold text-slate-800">{item.cpu_temperature_celsius || 'N/A'} °C</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-slate-100">
                  <span className="text-slate-400">Signal Strength:</span>
                  <span className="font-semibold text-slate-800">{item.signal_strength_dbm || 'N/A'} dBm</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-slate-100">
                  <span className="text-slate-400">Link Quality:</span>
                  <span className="font-semibold text-slate-800">{item.link_quality_percentage || 'N/A'}%</span>
                </div>

                <div className="pt-2">
                  <div className="flex justify-between text-xs text-slate-500 mb-1">
                    <span>Battery Status</span>
                    <span className="font-semibold text-slate-700">{item.battery_percentage || 0}%</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-2 rounded-full transition-all duration-300 ${
                        (item.battery_percentage || 0) < 30 ? 'bg-rose-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${Math.min(100, Math.max(0, item.battery_percentage || 0))}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <button
                  onClick={() => onViewDetails(item)}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium rounded transition-colors"
                >
                  Full Report
                </button>
                {isAdmin && (
                  <div className="flex items-center space-x-1.5">
                    <button
                      onClick={() => handleOpenEdit(item)}
                      className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 text-xs font-medium rounded transition-colors"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(item.telemetry_id, item.satellite_id)}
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
                {editingTelem ? 'Edit Telemetry' : 'Add Telemetry'}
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
                  Satellite *
                </label>
                <select
                  required
                  disabled={!!editingTelem}
                  value={formData.satellite_id}
                  onChange={(e) => setFormData({ ...formData, satellite_id: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm disabled:opacity-50"
                >
                  <option value="">Select a Satellite</option>
                  {satellites.map((s) => (
                    <option key={s.satellite_id} value={s.satellite_id}>
                      {s.satellite_name} (#{s.satellite_id})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Altitude (km)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.altitude}
                    onChange={(e) => setFormData({ ...formData, altitude: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    placeholder="e.g. 408"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Velocity (m/s)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.velocity}
                    onChange={(e) => setFormData({ ...formData, velocity: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    placeholder="e.g. 7660"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Battery (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    value={formData.battery_percentage}
                    onChange={(e) => setFormData({ ...formData, battery_percentage: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    CPU Temperature (°C)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.cpu_temperature_celsius}
                    onChange={(e) => setFormData({ ...formData, cpu_temperature_celsius: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Signal Strength (dBm)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.signal_strength_dbm}
                    onChange={(e) => setFormData({ ...formData, signal_strength_dbm: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    placeholder="e.g. -75"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Link Quality (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    value={formData.link_quality_percentage}
                    onChange={(e) => setFormData({ ...formData, link_quality_percentage: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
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
                  {editingTelem ? 'Update Telemetry' : 'Register Telemetry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
