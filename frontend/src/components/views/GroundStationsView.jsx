import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useConfirm } from '../../context/ConfirmContext';
import { createGroundStation, updateGroundStation, deleteGroundStation } from '../../services/api';

export default function GroundStationsView({ groundStations, missions, onRefresh, onViewDetails, onOpenImageModal }) {
  const { isAdmin } = useAuth();
  const { showToast } = useToast();
  const { confirm } = useConfirm();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStation, setEditingStation] = useState(null);
  const [formData, setFormData] = useState({
    station_name: '',
    station_code: '',
    latitude: '',
    longitude: '',
    country: '',
    antenna_type: 'Parabolic Dish',
    status: 'Active',
    uptime_percentage: 99.5,
    mission_id: '',
  });

  const handleOpenAdd = () => {
    setEditingStation(null);
    setFormData({
      station_name: '',
      station_code: '',
      latitude: '',
      longitude: '',
      country: '',
      antenna_type: 'Parabolic Dish',
      status: 'Active',
      uptime_percentage: 99.5,
      mission_id: missions[0]?.mission_id || '',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = async (station) => {
    const confirmed = await confirm({
      title: 'Confirm Edit Ground Station',
      message: `Are you sure you want to edit ground station "${station.station_name}"?`,
      confirmText: 'Edit Station',
      variant: 'primary',
    });
    if (!confirmed) return;

    setEditingStation(station);
    setFormData({
      station_name: station.station_name || '',
      station_code: station.station_code || '',
      latitude: station.latitude || '',
      longitude: station.longitude || '',
      country: station.country || '',
      antenna_type: station.antenna_type || 'Parabolic Dish',
      status: station.status || 'Active',
      uptime_percentage: station.uptime_percentage !== undefined ? station.uptime_percentage : 99.5,
      mission_id: station.mission_id || '',
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id, name) => {
    const confirmed = await confirm({
      title: 'Confirm Delete Ground Station',
      message: `Are you sure you want to delete ground station "${name}"? This action cannot be undone.`,
      confirmText: 'Delete',
      variant: 'danger',
    });
    if (!confirmed) return;
    try {
      await deleteGroundStation(id);
      showToast('Ground station deleted successfully', 'success');
      onRefresh();
    } catch (err) {
      showToast(err.message || 'Error deleting ground station', 'error');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const confirmed = await confirm({
      title: editingStation ? 'Confirm Save Changes' : 'Confirm Save Ground Station',
      message: editingStation
        ? `Are you sure you want to save changes to ground station "${formData.station_name}"?`
        : `Are you sure you want to save new ground station "${formData.station_name}"?`,
      confirmText: editingStation ? 'Save Changes' : 'Save Station',
      variant: 'success',
    });
    if (!confirmed) return;
    try {
      const stationId = editingStation?.station_id || editingStation?.ground_station_id;
      if (editingStation) {
        await updateGroundStation(stationId, formData);
        showToast('Ground station updated successfully', 'success');
      } else {
        await createGroundStation(formData);
        showToast('Ground station created successfully', 'success');
      }
      setIsModalOpen(false);
      onRefresh();
    } catch (err) {
      showToast(err.message || 'Error saving ground station', 'error');
    }
  };

  const getStatusBadge = (status) => {
    const s = (status || '').toLowerCase();
    if (s === 'active' || s === 'online') {
      return 'bg-emerald-50 text-emerald-600 border border-emerald-200';
    }
    if (s === 'maintenance') {
      return 'bg-amber-50 text-amber-600 border border-amber-200';
    }
    return 'bg-rose-50 text-rose-600 border border-rose-200';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Ground Stations</h2>
          <p className="text-sm text-slate-500 mt-0.5">Global communication stations and tracking facilities</p>
        </div>
        {isAdmin && (
          <button
            onClick={handleOpenAdd}
            className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-medium rounded-lg text-sm shadow-sm transition-all duration-150 flex items-center space-x-1.5"
          >
            <span>+</span>
            <span>Add Ground Station</span>
          </button>
        )}
      </div>

      {(!groundStations || groundStations.length === 0) ? (
        <div className="text-center py-16 bg-white rounded-xl border border-slate-200 shadow-sm">
          <div className="text-4xl mb-3">📡</div>
          <p className="text-slate-600 font-medium">No ground stations found</p>
          <p className="text-sm text-slate-400 mt-1">Add a new ground station to start tracking communications.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {groundStations.map((station) => {
            const stationId = station.station_id || station.ground_station_id;
            return (
              <div
                key={stationId}
                className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col overflow-hidden"
              >
                {station.image_url ? (
                  <div className="h-44 w-full bg-slate-100 overflow-hidden relative">
                    <img
                      src={station.image_url}
                      alt={station.station_name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 right-3">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${getStatusBadge(station.status)}`}>
                        {station.status || 'Active'}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 pb-0 flex items-center justify-between">
                    <span className="text-2xl">📡</span>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${getStatusBadge(station.status)}`}>
                      {station.status || 'Active'}
                    </span>
                  </div>
                )}

                <div className="p-5 flex-1 flex flex-col">
                  {!station.image_url && <div className="mt-2" />}
                  <h3 className="font-bold text-lg text-slate-800 mb-2">{station.station_name}</h3>

                  <div className="space-y-2 text-sm text-slate-600 mb-4 flex-1">
                    <div className="flex justify-between items-center py-1 border-b border-slate-100">
                      <span className="text-slate-400">Station Code:</span>
                      <span className="font-medium text-slate-700">{station.station_code || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between items-center py-1 border-b border-slate-100">
                      <span className="text-slate-400">Country:</span>
                      <span className="font-medium text-slate-700">{station.country || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between items-center py-1 border-b border-slate-100">
                      <span className="text-slate-400">Antenna Type:</span>
                      <span className="font-medium text-slate-700 truncate max-w-[140px] text-right" title={station.antenna_type}>
                        {station.antenna_type || 'N/A'}
                      </span>
                    </div>
                    <div className="pt-2">
                      <div className="flex justify-between text-xs text-slate-500 mb-1">
                        <span>Uptime</span>
                        <span className="font-semibold text-slate-700">{station.uptime_percentage || 0}%</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-emerald-500 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${Math.min(100, Math.max(0, station.uptime_percentage || 0))}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                    <button
                      onClick={() => onViewDetails(station)}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium rounded transition-colors"
                    >
                      Investigate
                    </button>
                    {isAdmin && (
                      <div className="flex items-center space-x-1.5">
                        <button
                          onClick={() => onOpenImageModal('groundstations', stationId)}
                          className="px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 text-xs font-medium rounded transition-colors"
                        >
                          📷 Image
                        </button>
                        <button
                          onClick={() => handleOpenEdit(station)}
                          className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 text-xs font-medium rounded transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(stationId, station.station_name)}
                          className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-medium rounded transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto text-white p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <h3 className="text-xl font-bold text-white">
                {editingStation ? 'Edit Ground Station' : 'Add Ground Station'}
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
                  Station Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.station_name}
                  onChange={(e) => setFormData({ ...formData, station_name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  placeholder="e.g. ISTRAC Bengaluru"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Station Code
                  </label>
                  <input
                    type="text"
                    value={formData.station_code}
                    onChange={(e) => setFormData({ ...formData, station_code: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    placeholder="e.g. BLR-01"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Country
                  </label>
                  <input
                    type="text"
                    value={formData.country}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    placeholder="e.g. India"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Latitude
                  </label>
                  <input
                    type="number"
                    step="0.0001"
                    value={formData.latitude}
                    onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    placeholder="e.g. 12.9716"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Longitude
                  </label>
                  <input
                    type="number"
                    step="0.0001"
                    value={formData.longitude}
                    onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    placeholder="e.g. 77.5946"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Antenna Type
                  </label>
                  <input
                    type="text"
                    value={formData.antenna_type}
                    onChange={(e) => setFormData({ ...formData, antenna_type: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    placeholder="e.g. 32m Deep Space Dish"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="Maintenance">Maintenance</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Uptime %
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    value={formData.uptime_percentage}
                    onChange={(e) => setFormData({ ...formData, uptime_percentage: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                </div>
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
                  {editingStation ? 'Update Station' : 'Create Station'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
