import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useConfirm } from '../../context/ConfirmContext';
import { useToast } from '../../context/ToastContext';

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const { confirm } = useConfirm();
  const { showToast } = useToast();

  const handleLogout = async () => {
    const confirmed = await confirm({
      title: 'Confirm Logout',
      message: 'Are you sure you want to log out of AstroLink Agency?',
      confirmText: 'Logout',
      cancelText: 'Stay Signed In',
      variant: 'warning',
    });
    if (!confirmed) return;
    logout();
    showToast('Logged out successfully', 'info');
  };

  return (
    <nav className="bg-[#1a1f37] border-b border-slate-700/60 sticky top-0 z-50 px-6 py-3.5 shadow-md">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🛰️</span>
          <span className="text-xl font-bold bg-gradient-to-r from-[#5b7cfa] to-[#9775fa] bg-clip-text text-transparent">
            AstroLink Agency
          </span>
        </div>

        <div className="flex items-center gap-4 text-sm">
          <span className="text-white font-medium">
            {user?.full_name || user?.name || user?.username || 'Operator'}
          </span>
          <span className="text-xs px-2.5 py-0.5 rounded-full font-medium bg-white/10 text-slate-200 border border-white/20">
            {isAdmin ? 'Admin' : 'User'}
          </span>
          <button
            onClick={handleLogout}
            className="px-3.5 py-1.5 rounded-md border border-rose-500 text-rose-400 hover:bg-rose-500 hover:text-white transition duration-200 text-xs font-semibold"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}
