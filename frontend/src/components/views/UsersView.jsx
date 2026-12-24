import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useConfirm } from '../../context/ConfirmContext';
import { updateUserRole, deleteUser } from '../../services/api';

export default function UsersView({ users, onRefresh }) {
  const { isAdmin, user: currentUser } = useAuth();
  const { showToast } = useToast();
  const { confirm } = useConfirm();

  const [selectedUser, setSelectedUser] = useState(null);
  const [newRole, setNewRole] = useState('user');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleOpenEditRole = async (user) => {
    const confirmed = await confirm({
      title: 'Confirm Edit User Role',
      message: `Are you sure you want to edit the role for "${user.full_name || user.email}"?`,
      confirmText: 'Edit Role',
      variant: 'primary',
    });
    if (!confirmed) return;

    setSelectedUser(user);
    setNewRole(user.role || 'user');
    setIsModalOpen(true);
  };

  const handleSaveRole = async () => {
    if (!selectedUser) return;
    const confirmed = await confirm({
      title: 'Confirm Save Role',
      message: `Are you sure you want to save role "${newRole}" for "${selectedUser.full_name || selectedUser.email}"?`,
      confirmText: 'Save Role',
      variant: 'success',
    });
    if (!confirmed) return;
    try {
      await updateUserRole(selectedUser.user_id, newRole);
      showToast('User role updated successfully', 'success');
      setIsModalOpen(false);
      onRefresh();
    } catch (err) {
      showToast(err.message || 'Error updating user role', 'error');
    }
  };

  const handleDeleteUser = async (user) => {
    if (user.user_id === currentUser?.user_id) {
      showToast('You cannot delete your own account while logged in', 'error');
      return;
    }
    const confirmed = await confirm({
      title: 'Confirm Delete User',
      message: `Are you sure you want to delete user "${user.full_name || user.email}"? This action cannot be undone.`,
      confirmText: 'Delete',
      variant: 'danger',
    });
    if (!confirmed) return;
    try {
      await deleteUser(user.user_id);
      showToast('User deleted successfully', 'success');
      onRefresh();
    } catch (err) {
      showToast(err.message || 'Error deleting user', 'error');
    }
  };

  if (!isAdmin) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-8 text-center shadow-sm">
        <div className="text-3xl mb-2">🔒</div>
        <h3 className="text-lg font-bold text-slate-800">Access Denied</h3>
        <p className="text-slate-500 text-sm mt-1">Administrator privileges required to access User Management.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">User Management</h2>
          <p className="text-sm text-slate-500 mt-0.5">Manage operator accounts, access privileges, and system roles</p>
        </div>
        <div className="text-xs text-slate-500 bg-slate-100 px-3 py-1.5 rounded-full font-medium">
          Total Users: {users?.length || 0}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                <th className="py-3 px-4">User ID</th>
                <th className="py-3 px-4">Full Name</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {(!users || users.length === 0) ? (
                <tr>
                  <td colSpan="5" className="py-8 text-center text-slate-500">
                    No users found.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.user_id} className="hover:bg-slate-50/75 transition-colors">
                    <td className="py-3 px-4 text-slate-500 font-mono text-xs">#{u.user_id}</td>
                    <td className="py-3 px-4 font-medium text-slate-800">
                      {u.full_name || 'N/A'}
                      {u.user_id === currentUser?.user_id && (
                        <span className="ml-2 px-1.5 py-0.5 text-[10px] bg-slate-200 text-slate-700 rounded font-normal">
                          You
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-600">{u.email}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          u.role === 'admin'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        }`}
                      >
                        {u.role === 'admin' ? 'Admin' : 'User'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <button
                        onClick={() => handleOpenEditRole(u)}
                        className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded text-xs font-medium transition-colors"
                      >
                        Edit Role
                      </button>
                      <button
                        onClick={() => handleDeleteUser(u)}
                        disabled={u.user_id === currentUser?.user_id}
                        className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded text-xs font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Role Edit Modal */}
      {isModalOpen && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-xl shadow-2xl max-w-sm w-full text-white p-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-lg font-bold text-white">Update User Role</h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white text-2xl font-light"
              >
                &times;
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <p className="text-xs text-slate-400">User Account</p>
                <p className="font-semibold text-slate-200 text-sm mt-0.5">
                  {selectedUser.full_name || selectedUser.email}
                </p>
                <p className="text-xs text-slate-500 font-mono">{selectedUser.email}</p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Assigned Role *
                </label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                >
                  <option value="user">User (Standard Access)</option>
                  <option value="admin">Admin (Full Control)</option>
                </select>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveRole}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-lg shadow-sm transition-colors"
                >
                  Update Role
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
