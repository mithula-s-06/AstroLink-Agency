import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useConfirm } from '../../context/ConfirmContext';
import { createMission, updateMission, deleteMission } from '../../services/api';

export default function MissionsView({ missions, organizations, onRefresh, onViewDetails, onOpenImageModal }) {
  const { isAdmin } = useAuth();
  const { showToast } = useToast();
  const { confirm } = useConfirm();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMission, setEditingMission] = useState(null);
  const [formData, setFormData] = useState({
    mission_name: '',
    mission_type: 'Lunar',
    mission_status: 'Planning',
    org_id: '',
    start_date: '',
    end_date: '',
    mission_description: '',
    budget: '',
  });

  const handleOpenAdd = () => {
    setEditingMission(null);
    setFormData({
      mission_name: '',
      mission_type: 'Lunar',
      mission_status: 'Planning',
      org_id: organizations[0]?.org_id || 1,
      start_date: '',
      end_date: '',
      mission_description: '',
      budget: '',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = async (mission) => {
    const confirmed = await confirm({
      title: 'Confirm Edit Mission',
      message: `Are you sure you want to edit mission "${mission.mission_name}"?`,
      confirmText: 'Edit Mission',
      variant: 'primary',
    });
    if (!confirmed) return;

    setEditingMission(mission);
    setFormData({
      mission_name: mission.mission_name || '',
      mission_type: mission.mission_type || 'Lunar',
      mission_status: mission.mission_status || 'Planning',
      org_id: mission.org_id || organizations[0]?.org_id || 1,
      start_date: mission.start_date ? mission.start_date.split('T')[0] : '',
      end_date: mission.end_date ? mission.end_date.split('T')[0] : '',
      mission_description: mission.mission_description || '',
      budget: mission.budget || '',
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id, name) => {
    const confirmed = await confirm({
      title: 'Confirm Delete Mission',
      message: `Are you sure you want to delete mission "${name}"? This action cannot be undone.`,
      confirmText: 'Delete',
      variant: 'danger',
    });
    if (!confirmed) return;
    try {
      await deleteMission(id);
      showToast('Mission deleted successfully', 'success');
      onRefresh();
    } catch (err) {
      showToast(err.message || 'Error deleting mission', 'error');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const confirmed = await confirm({
      title: editingMission ? 'Confirm Save Changes' : 'Confirm Save Mission',
      message: editingMission
        ? `Are you sure you want to save changes to mission "${formData.mission_name}"?`
        : `Are you sure you want to save new mission "${formData.mission_name}"?`,
      confirmText: editingMission ? 'Save Changes' : 'Save Mission',
      variant: 'success',
    });
    if (!confirmed) return;
    try {
      if (editingMission) {
        await updateMission(editingMission.mission_id, formData);
        showToast('Mission updated successfully', 'success');
      } else {
        await createMission(formData);
        showToast('Mission created successfully', 'success');
      }
      setIsModalOpen(false);
      onRefresh();
    } catch (err) {
      showToast(err.message || 'Error saving mission', 'error');
    }
  };

  const getStatusBadge = (status) => {
    const s = (status || '').toLowerCase();
    if (s === 'completed') {
      return 'bg-blue-50 text-blue-600 border border-blue-200';
    }
    if (s === 'active') {
      return 'bg-emerald-50 text-emerald-600 border border-emerald-200';
    }
    if (s === 'failed' || s === 'decommissioned') {
      return 'bg-rose-50 text-rose-600 border border-rose-200';
    }
    return 'bg-amber-50 text-amber-600 border border-amber-200';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Missions</h2>
          <p className="text-sm text-slate-500 mt-0.5">Manage and track orbital and exploration missions</p>
        </div>

        {isAdmin && (
          <button
            onClick={handleOpenAdd}
            className="px-5 py-2.5 bg-[#5b7cfa] hover:bg-[#4a65d9] text-white rounded-xl font-semibold text-sm shadow-sm transition flex items-center gap-2"
          >
            <span>+</span> Add Mission
          </button>
        )}
      </div>

      {missions.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 text-slate-500">
          <span className="text-4xl block mb-3">🚀</span>
          <p className="text-base font-medium">No missions found</p>
          <p className="text-xs text-slate-400 mt-1">Add a new mission to begin tracking space activities.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {missions.map((mission) => {
            const launchDate = mission.start_date
              ? new Date(mission.start_date).toLocaleDateString()
              : 'N/A';

            return (
              <div
                key={mission.mission_id}
                className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-sm hover:shadow-md hover:border-[#5b7cfa]/60 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className={`text-xs px-3 py-1 rounded-full font-semibold ${getStatusBadge(mission.mission_status)}`}>
                      {mission.mission_status || 'Planning'}
                    </span>
                    <span className="text-xs text-slate-400">ID: #{mission.mission_id}</span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-800 mb-3">{mission.mission_name}</h3>

                  {mission.image_url ? (
                    <img
                      src={mission.image_url}
                      alt={mission.mission_name}
                      className="w-full h-44 object-cover rounded-xl mb-4 border border-slate-100"
                    />
                  ) : (
                    <div className="w-full h-40 bg-slate-100 rounded-xl mb-4 flex items-center justify-center text-slate-400 text-3xl">
                      🚀
                    </div>
                  )}

                  <div className="space-y-1.5 text-xs text-slate-600 mb-4 bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <p>
                      <strong className="text-slate-700">Type:</strong> {mission.mission_type}
                    </p>
                    <p>
                      <strong className="text-slate-700">Organization:</strong> {mission.org_name || 'ISRO'}
                    </p>
                    {mission.budget && (
                      <p>
                        <strong className="text-slate-700">Budget:</strong> ${Number(mission.budget).toLocaleString()}
                      </p>
                    )}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs text-slate-400">Launched: {launchDate}</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => onViewDetails(mission)}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition"
                    >
                      View
                    </button>
                    {isAdmin && (
                      <>
                        <button
                          onClick={() => handleOpenEdit(mission)}
                          className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-[#5b7cfa] rounded-lg text-xs font-semibold transition"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(mission.mission_id, mission.mission_name)}
                          className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-500 rounded-lg text-xs font-semibold transition"
                        >
                          Delete
                        </button>
                        <button
                          onClick={() => onOpenImageModal('missions', mission.mission_id)}
                          className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-semibold transition"
                        >
                          Add Image
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Mission Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#1a1f3a] text-white rounded-2xl w-full max-w-xl p-6 border border-slate-700 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-700">
              <h2 className="text-lg font-bold">
                {editingMission ? 'Edit Mission' : 'Add Mission'}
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
                  Mission Name *
                </label>
                <input
                  type="text"
                  value={formData.mission_name}
                  onChange={(e) => setFormData({ ...formData, mission_name: e.target.value })}
                  placeholder="e.g. Chandrayaan-3"
                  required
                  className="w-full px-3.5 py-2.5 bg-slate-900/80 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-[#5b7cfa]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Mission Type *
                  </label>
                  <select
                    value={formData.mission_type}
                    onChange={(e) => setFormData({ ...formData, mission_type: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-900/80 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-[#5b7cfa]"
                  >
                    <option value="Lunar">Lunar</option>
                    <option value="Earth Orbit">Earth Orbit</option>
                    <option value="Deep Space">Deep Space</option>
                    <option value="Planetary">Planetary</option>
                    <option value="Communications">Communications</option>
                    <option value="Weather">Weather</option>
                    <option value="Navigation">Navigation</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Status *
                  </label>
                  <select
                    value={formData.mission_status}
                    onChange={(e) => setFormData({ ...formData, mission_status: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-900/80 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-[#5b7cfa]"
                  >
                    <option value="Planning">Planning</option>
                    <option value="Active">Active</option>
                    <option value="Completed">Completed</option>
                    <option value="On Hold">On Hold</option>
                    <option value="Failed">Failed</option>
                    <option value="Decommissioned">Decommissioned</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Organization *
                </label>
                <select
                  value={formData.org_id}
                  onChange={(e) => setFormData({ ...formData, org_id: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-900/80 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-[#5b7cfa]"
                >
                  {organizations.map((org) => (
                    <option key={org.org_id} value={org.org_id}>
                      {org.org_name} ({org.org_code})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Start Date *
                  </label>
                  <input
                    type="date"
                    value={formData.start_date}
                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                    required
                    className="w-full px-3.5 py-2.5 bg-slate-900/80 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-[#5b7cfa]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    End Date *
                  </label>
                  <input
                    type="date"
                    value={formData.end_date}
                    onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                    required
                    className="w-full px-3.5 py-2.5 bg-slate-900/80 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-[#5b7cfa]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Budget (USD)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.budget}
                  onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                  placeholder="e.g. 100000000"
                  className="w-full px-3.5 py-2.5 bg-slate-900/80 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-[#5b7cfa]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Description
                </label>
                <textarea
                  rows="3"
                  value={formData.mission_description}
                  onChange={(e) => setFormData({ ...formData, mission_description: e.target.value })}
                  placeholder="Mission objectives and background..."
                  className="w-full px-3.5 py-2.5 bg-slate-900/80 border border-slate-700 rounded-lg text-white text-sm focus:outline-none focus:border-[#5b7cfa]"
                ></textarea>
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
                  {editingMission ? 'Update Mission' : 'Create Mission'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
