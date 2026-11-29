import React from 'react';
import { useAuth } from '../../context/AuthContext';

export default function Sidebar({ currentView, onViewChange }) {
  const { isAdmin } = useAuth();

  const menuItems = [
    { id: 'overview', label: 'Overview', icon: '📊' },
    { id: 'missions', label: 'Missions', icon: '🚀' },
    { id: 'satellites', label: 'Satellites', icon: '🛰️' },
    { id: 'groundstations', label: 'Ground Stations', icon: '📡' },
    { id: 'anomalies', label: 'Anomalies', icon: '⚠️' },
    { id: 'crewlogs', label: 'Crew Logs', icon: '📝' },
    { id: 'telemetry', label: 'Telemetry', icon: '📈' },
  ];

  if (isAdmin) {
    menuItems.push({ id: 'users', label: 'Users', icon: '👥' });
  }

  return (
    <aside className="w-64 bg-[#1a1f37] border-r border-slate-700/60 p-4 flex flex-col shrink-0 min-h-[calc(100vh-61px)]">
      <ul className="space-y-1.5">
        {menuItems.map((item) => {
          const isActive = currentView === item.id;
          return (
            <li key={item.id}>
              <button
                onClick={() => onViewChange(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition duration-200 text-left ${
                  isActive
                    ? 'bg-gradient-to-r from-[#5b7cfa] to-[#9775fa] text-white shadow-md shadow-indigo-500/25'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                <span>{item.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
