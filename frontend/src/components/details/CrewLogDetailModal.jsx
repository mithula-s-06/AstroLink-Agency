import React, { useEffect, useState } from 'react';
import { fetchCrewLogDetails } from '../../services/api';

export default function CrewLogDetailModal({ logId, onClose }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    async function load() {
      try {
        setLoading(true);
        const res = await fetchCrewLogDetails(logId);
        if (isMounted) setData(res);
      } catch (err) {
        if (isMounted) setError(err.message || 'Error loading crew log details');
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    load();
    return () => { isMounted = false; };
  }, [logId]);

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <div className="text-cyan-400 font-semibold text-lg flex items-center space-x-3">
          <svg className="animate-spin h-6 w-6 text-cyan-400" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
          </svg>
          <span>Retrieving crew journal log...</span>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <div className="bg-[#1a2841] border border-red-500/30 rounded-xl p-8 max-w-md w-full text-center text-white">
          <p className="text-red-400 font-medium mb-4">{error || 'Crew log not found'}</p>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-sm"
          >
            ← Close
          </button>
        </div>
      </div>
    );
  }

  const log = data.crew_log || data.log || data;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#1a2841]/95 backdrop-blur-md text-[#e0e0e0] p-4 sm:p-8 animate-fade-in">
      <div className="max-w-3xl mx-auto space-y-8 pb-12">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 border-b-2 border-cyan-500/30 gap-4">
          <div>
            <div className="flex items-center space-x-3">
              <h1 className="text-3xl font-extrabold text-white tracking-tight">
                📝 Log: {log.crew_member_name}
              </h1>
              <span className="text-xs px-2.5 py-1 rounded bg-cyan-950 text-cyan-400 border border-cyan-800 font-mono">
                Entry #{log.log_id}
              </span>
            </div>
            <p className="text-sm text-cyan-400/80 mt-1">Astronaut and mission operator activity journal</p>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-[#1e3a5f] hover:bg-cyan-500 hover:text-[#1e3a5f] text-cyan-400 border border-cyan-400/60 rounded-lg text-sm font-semibold transition-all shadow-sm"
          >
            ← Back to Crew Logs
          </button>
        </div>

        {/* Info Grid */}
        <div className="bg-[#1e3a5f]/80 border border-cyan-500/20 rounded-xl p-6 backdrop-blur-md space-y-4">
          <h3 className="text-cyan-400 font-bold text-lg pb-3 border-b border-cyan-500/30">
            Log Entry Details
          </h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-[#90caf9] font-medium block">Crew Member:</span>
              <span className="text-white font-semibold mt-0.5 inline-block">{log.crew_member_name || 'N/A'}</span>
            </div>
            <div>
              <span className="text-[#90caf9] font-medium block">Role:</span>
              <span className="text-cyan-300 font-semibold mt-0.5 inline-block">{log.crew_member_role || 'N/A'}</span>
            </div>
            <div>
              <span className="text-[#90caf9] font-medium block">Date & Time:</span>
              <span className="text-white mt-0.5 inline-block">
                {log.log_date ? new Date(log.log_date).toLocaleDateString() : 'N/A'} {log.log_time ? `at ${log.log_time}` : ''}
              </span>
            </div>
            <div>
              <span className="text-[#90caf9] font-medium block">Activity Type:</span>
              <span className="text-white mt-0.5 inline-block">{log.activity_type || 'General Operations'}</span>
            </div>
            <div>
              <span className="text-[#90caf9] font-medium block">Duration:</span>
              <span className="text-white mt-0.5 inline-block">{log.duration_hours || 0} hours</span>
            </div>
            <div>
              <span className="text-[#90caf9] font-medium block">Mission ID:</span>
              <span className="text-white mt-0.5 inline-block">{log.mission_id ? `#${log.mission_id}` : 'N/A'}</span>
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="bg-[#1e3a5f]/80 border border-cyan-500/20 rounded-xl p-6 backdrop-blur-md">
          <h3 className="text-cyan-400 font-bold text-lg pb-3 border-b border-cyan-500/30 mb-3">
            Officer Journal & Mission Notes
          </h3>
          <p className="text-white/90 text-sm leading-relaxed whitespace-pre-line">
            {log.log_description || 'No detailed log journal recorded.'}
          </p>
        </div>
      </div>
    </div>
  );
}
