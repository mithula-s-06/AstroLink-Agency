import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useConfirm } from '../../context/ConfirmContext';
import { createSatellite, updateSatellite, deleteSatellite } from '../../services/api';

export default function SatellitesView({ satellites, missions, onRefresh, onViewDetails, onOpenImageModal }) {
  const { isAdmin } = useAuth();
  const { showToast } = useToast();
  const { confirm } = useConfirm();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSat, setEditingSat] = useState(null);
  const [formData, setFormData] = useState({
    satellite_name: '',
    norad_id: '',
    mission_id: '',
    satellite_type: 'LEO',
    launch_date: '',
    weight_kg: '',
    status: 'In Orbit',
    current_battery_percentage: 100,
    operational_life_years: 5,
  });

  const handleOpenAdd = () => {
    setEditingSat(null);
    setFormData({
      satellite_name: '',
      norad_id: '',
      mission_id: missions[0]?.mission_id || '',
      satellite_type: 'LEO',
      launch_date: '',
      weight_kg: '',
      status: 'In Orbit',
      current_battery_percentage: 100,
      operational_life_years: 5,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = async (sat) => {
    const confirmed = await confirm({
      title: 'Confirm Edit Satellite',
      message: `Are you sure you want to edit satellite "${sat.satellite_name}"?`,
      confirmText: 'Edit Satellite',
      variant: 'primary',
    });
    if (!confirmed) return;

    setEditingSat(sat);
    setFormData({
      satellite_name: sat.satellite_name || '',
      norad_id: sat.norad_id || '',
      mission_id: sat.mission_id || '',
      satellite_type: sat.satellite_type || 'LEO',
      launch_date: sat.launch_date ? sat.launch_date.split('T')[0] : '',
      weight_kg: sat.weight_kg || '',
      status: sat.status || 'In Orbit',
      current_battery_percentage: sat.current_battery_percentage || 100,
      operational_life_years: sat.operational_life_years || 5,
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id, name) => {
    const confirmed = await confirm({
      title: 'Confirm Delete Satellite',
      message: `Are you sure you want to delete satellite "${name}"? This action cannot be undone.`,
      confirmText: 'Delete',
      variant: 'danger',
    });
    if (!confirmed) return;
    try {
      await deleteSatellite(id);
      showToast('Satellite deleted successfully', 'success');
      onRefresh();
    } catch (err) {
      showToast(err.message || 'Error deleting satellite', 'error');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const confirmed = await confirm({
      title: editingSat ? 'Confirm Save Changes' : 'Confirm Save Satellite',
      message: editingSat
        ? `Are you sure you want to save changes to satellite "${formData.satellite_name}"?`
        : `Are you sure you want to save new satellite "${formData.satellite_name}"?`,
      confirmText: editingSat ? 'Save Changes' : 'Save Satellite',
      variant: 'success',
    });
    if (!confirmed) return;
    try {
      if (editingSat) {
        await updateSatellite(editingSat.satellite_id, formData);
        showToast('Satellite updated successfully', 'success');
      } else {
        await createSatellite(formData);
        showToast('Satellite created successfully', 'success');
      }
      setIsModalOpen(false);
      onRefresh();
    } catch (err) {
      showToast(err.message || 'Error saving satellite', 'error');
    }
  };

  const getStatusBadge = (status) => {
    const s = (status || '').toLowerCase();
    if (s.includes('orbit') || s === 'operational') {
      return 'bg-emerald-50 text-emerald-600 border border-emerald-200';
    }
    if (s === 'lost' || s === 'decommissioned') {
      return 'bg-rose-50 text-rose-600 border border-rose-200';
    }
    return 'bg-blue-50 text-blue-600 border border-blue-200';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Satellites</h2>
          <p className="text-sm text-slate-500 mt-0.5">Orbital fleet health, coordinates, and power monitoring</p>
        </div>

        {isAdmin && (
          <button
            onClick={handleOpenAdd}
            className="px-5 py-2.5 bg-[#5b7cfa] hover:bg-[#4a65d9] text-white rounded-xl font-semibold text-sm shadow-sm transition flex items-center gap-2"
          >
            <span>+</span> Add Satellite
          </button>
        )}
      </div>

      {satellites.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 text-slate-500">
          <span className="text-4xl block mb-3">🛰️</span>
          <p className="text-base font-medium">No satellites found</p>
          <p className="text-xs text-slate-400 mt-1">Deploy a new satellite to start receiving telemetry.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {satellites.map((sat) => (
            <div
              key={sat.satellite_id}
              className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-sm hover:shadow-md hover:border-[#5b7cfa]/60 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className={`text-xs px-3 py-1 rounded-full font-semibold ${getStatusBadge(sat.status)}`}>
                    {sat.status || 'Operational'}
                  </span>
                  <span className="text-xs text-slate-400">ID: #{sat.satellite_id}</span>
                </div>

                <h3 className="text-lg font-bold text-slate-800 mb-3">{sat.satellite_name}</h3>

                {sat.image_url ? (
                  <img
                    src={sat.image_url}
                    alt={sat.satellite_name}
                    className="w-full h-44 object-cover rounded-xl mb-4 border border-slate-100"
                  />
                ) : (
                  <div className="w-full h-40 bg-slate-100 rounded-xl mb-4 flex items-center justify-center text-slate-400 text-3xl">
                    🛰️
                  </div>
                )}

                <div className="space-y-1.5 text-xs text-slate-600 mb-4 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <p>
                    <strong className="text-slate-700">Type:</strong> {sat.satellite_type || 'N/A'}
                  </p>
                  <p>
                    <strong className="text-slate-700">Mission:</strong> {sat.mission_name || 'Assigned'}
                  </p>
                  <div className="flex items-center justify-between pt-1">
                    <strong className="text-slate-700">Battery:</strong>
                    <div className="flex items-center gap-2">
                      <div className="w-20 bg-slate-200 rounded-full h-2 overflow-hidden">
                        <div
                          className={`h-2 rounded-full ${
                            Number(sat.current_battery_percentage) > 60
                              ? 'bg-emerald-500'
                              : Number(sat.current_battery_percentage) > 30
                              ? 'bg-amber-500'
                              : 'bg-rose-500'
                          }`}
                          style={{ width: `${sat.current_battery_percentage || 0}%` }}
                        ></div>
                      </div>
                      <span className="font-semibold text-slate-700">{sat.current_battery_percentage || 0}%</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
                <span className="text-xs text-slate-400">NORAD: {sat.norad_id || 'N/A'}</span>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => onViewDetails(sat)}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition"
                  >
                    Details
                  </button>
                  {isAdmin && (
                    <>
                      <button
                        onClick={() => handleOpenEdit(sat)}
                        className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-[#5b7cfa] rounded-lg text-xs font-semibold transition"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(sat.satellite_id, sat.satellite_name)}
                        className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-500 rounded-lg text-xs font-semibold transition"
                      >
                        Delete
                      </button>
                      <button
                        onClick={() => onOpenImageModal('satellites', sat.satellite_id)}
                        className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-semibold transition"
                      >
                        Add Image
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Satellite Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#1a1f3a] text-white rounded-2xl w-full max-w-xl p-6 border border-slate-700 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-700">
              <h2 className="text-lg font-bold">
                {editingSat ? 'Edit Satellite' : 'Add Satellite'}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white text-2xl leading-none"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 my-6">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Satellite Name *
                </label>
                <input
                  type="text"
                  value={formData.satellite_name}
                  onChange={(e) => setFormData({ ...formData, satellite_name: e.target.value })}
                  placeholder="e.g. INSAT-4B"
                  required
                  className="w-full px-3.5 py-2.5 bg-slate-900/80 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-[#5b7cfa]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    NORAD ID
                  </label>
                  <input
                    type="text"
                    value={formData.norad_id}
                    onChange={(e) => setFormData({ ...formData, norad_id: e.target.value })}
                    placeholder="e.g. 11222"
                    className="w-full px-3.5 py-2.5 bg-slate-900/80 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-[#5b7cfa]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Associated Mission *
                  </label>
                  <select
                    value={formData.mission_id}
                    onChange={(e) => setFormData({ ...formData, mission_id: e.target.value })}
                    required
                    className="w-full px-3.5 py-2.5 bg-slate-900/80 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-[#5b7cfa]"
                  >
                    <option value="">Select a Mission</option>
                    {missions.map((m) => (
                      <option key={m.mission_id} value={m.mission_id}>
                        {m.mission_name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Orbit Type *
                  </label>
                  <select
                    value={formData.satellite_type}
                    onChange={(e) => setFormData({ ...formData, satellite_type: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-900/80 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-[#5b7cfa]"
                  >
                    <option value="LEO">LEO (Low Earth Orbit)</option>
                    <option value="MEO">MEO (Medium Earth Orbit)</option>
                    <option value="GEO">GEO (Geostationary)</option>
                    <option value="Polar">Polar</option>
                    <option value="Sun-Synchronous">Sun-Synchronous</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Status *
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-900/80 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-[#5b7cfa]"
                  >
                    <option value="In Orbit">In Orbit</option>
                    <option value="Pre-Launch">Pre-Launch</option>
                    <option value="Lost">Lost</option>
                    <option value="Decommissioned">Decommissioned</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Launch Date
                  </label>
                  <input
                    type="date"
                    value={formData.launch_date}
                    onChange={(e) => setFormData({ ...formData, launch_date: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-900/80 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-[#5b7cfa]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Weight (kg)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.weight_kg}
                    onChange={(e) => setFormData({ ...formData, weight_kg: e.target.value })}
                    placeholder="e.g. 1500"
                    className="w-full px-3.5 py-2.5 bg-slate-900/80 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-[#5b7cfa]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Battery (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={formData.current_battery_percentage}
                    onChange={(e) => setFormData({ ...formData, current_battery_percentage: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-900/80 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-[#5b7cfa]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Operational Life (Years)
                </label>
                <input
                  type="number"
                  value={formData.operational_life_years}
                  onChange={(e) => setFormData({ ...formData, operational_life_years: e.target.value })}
                  placeholder="e.g. 5"
                  className="w-full px-3.5 py-2.5 bg-slate-900/80 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-[#5b7cfa]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-700">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#5b7cfa] hover:bg-[#4a65d9] text-white text-sm font-semibold transition"
                >
                  {editingSat ? 'Update Satellite' : 'Create Satellite'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
