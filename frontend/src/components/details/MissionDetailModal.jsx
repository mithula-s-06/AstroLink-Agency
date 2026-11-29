import React, { useEffect, useState } from 'react';
import { fetchMissionDetails } from '../../services/api';

export default function MissionDetailModal({ missionId, onClose, onOpenImageModal }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    async function load() {
      try {
        setLoading(true);
        const res = await fetchMissionDetails(missionId);
        if (isMounted) setData(res);
      } catch (err) {
        if (isMounted) setError(err.message || 'Error loading mission details');
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    load();
    return () => { isMounted = false; };
  }, [missionId]);

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <div className="text-cyan-400 font-semibold text-lg flex items-center space-x-3">
          <svg className="animate-spin h-6 w-6 text-cyan-400" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
          </svg>
          <span>Loading mission telemetry and payload...</span>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <div className="bg-[#1a2841] border border-red-500/30 rounded-xl p-8 max-w-md w-full text-center text-white">
          <p className="text-red-400 font-medium mb-4">{error || 'Mission not found'}</p>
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

  const { mission = {}, satellites = [], ground_stations = [], anomalies = [], crew_logs = [] } = data;

  const durationDays = mission.start_date && mission.end_date
    ? Math.ceil((new Date(mission.end_date) - new Date(mission.start_date)) / (1000 * 60 * 60 * 24))
    : 'N/A';

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#1a2841]/95 backdrop-blur-md text-[#e0e0e0] p-4 sm:p-8 animate-fade-in">
      <div className="max-w-6xl mx-auto space-y-8 pb-12">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 border-b-2 border-cyan-500/30 gap-4">
          <div>
            <div className="flex items-center space-x-3">
              <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                {mission.mission_name}
              </h1>
              <span className="text-xs px-2.5 py-1 rounded bg-cyan-950 text-cyan-400 border border-cyan-800 font-mono">
                ID #{mission.mission_id}
              </span>
            </div>
            <p className="text-sm text-cyan-400/80 mt-1">Deep space & exploration mission dossier</p>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-[#1e3a5f] hover:bg-cyan-500 hover:text-[#1e3a5f] text-cyan-400 border border-cyan-400/60 rounded-lg text-sm font-semibold transition-all shadow-sm"
          >
            ← Back to Missions
          </button>
        </div>

        {/* Main Mission Image */}
        {mission.image_url && (
          <div className="w-full max-h-96 rounded-xl overflow-hidden border border-cyan-500/20 shadow-2xl bg-black/40">
            <img
              src={mission.image_url}
              alt={mission.mission_name}
              className="w-full h-80 sm:h-96 object-cover"
            />
          </div>
        )}

        {/* Top Grid: Info & Timeline */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Mission Info Card */}
          <div className="bg-[#1e3a5f]/80 border border-cyan-500/20 rounded-xl p-6 backdrop-blur-md">
            <h3 className="text-cyan-400 font-bold text-lg pb-3 border-b border-cyan-500/30 mb-4 flex items-center justify-between">
              <span>Mission Details</span>
              <span className="text-xs px-2.5 py-0.5 rounded bg-cyan-900/60 text-cyan-300 font-normal">
                {mission.mission_status || 'Planning'}
              </span>
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between py-1 border-b border-cyan-900/30">
                <span className="text-[#90caf9] font-medium">Type:</span>
                <span className="text-white font-semibold">{mission.mission_type || 'N/A'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-cyan-900/30">
                <span className="text-[#90caf9] font-medium">Organization:</span>
                <span className="text-white font-semibold">{mission.org_name || 'ISRO'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-cyan-900/30">
                <span className="text-[#90caf9] font-medium">Budget:</span>
                <span className="text-white font-semibold">
                  {mission.budget ? `$${Number(mission.budget).toLocaleString()}` : 'N/A'}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-cyan-900/30">
                <span className="text-[#90caf9] font-medium">Status:</span>
                <span className="text-cyan-300 font-semibold">{mission.mission_status || 'N/A'}</span>
              </div>
            </div>
          </div>

          {/* Timeline Card */}
          <div className="bg-[#1e3a5f]/80 border border-cyan-500/20 rounded-xl p-6 backdrop-blur-md">
            <h3 className="text-cyan-400 font-bold text-lg pb-3 border-b border-cyan-500/30 mb-4">
              Mission Timeline
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between py-1 border-b border-cyan-900/30">
                <span className="text-[#90caf9] font-medium">Start Date:</span>
                <span className="text-white font-semibold">
                  {mission.start_date ? new Date(mission.start_date).toLocaleDateString() : 'N/A'}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-cyan-900/30">
                <span className="text-[#90caf9] font-medium">End Date:</span>
                <span className="text-white font-semibold">
                  {mission.end_date ? new Date(mission.end_date).toLocaleDateString() : 'N/A'}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-cyan-900/30">
                <span className="text-[#90caf9] font-medium">Mission Duration:</span>
                <span className="text-white font-semibold">{durationDays} days</span>
              </div>
              <div className="flex justify-between py-1 border-b border-cyan-900/30">
                <span className="text-[#90caf9] font-medium">Recorded In DB:</span>
                <span className="text-white font-semibold">
                  {mission.created_at ? new Date(mission.created_at).toLocaleDateString() : 'N/A'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Description Section */}
        <div className="bg-[#1e3a5f]/80 border border-cyan-500/20 rounded-xl p-6 backdrop-blur-md">
          <h3 className="text-cyan-400 font-bold text-lg pb-3 border-b border-cyan-500/30 mb-3">
            Mission Overview & Scientific Objectives
          </h3>
          <p className="text-white/90 text-sm leading-relaxed whitespace-pre-line">
            {mission.mission_description || 'No detailed mission description has been submitted for this record.'}
          </p>
        </div>

        {/* Linked Satellites */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-cyan-400 flex items-center justify-between pb-2 border-b border-cyan-500/30">
            <span>🛰️ Deployed Satellites</span>
            <span className="text-sm font-normal text-cyan-300">({satellites.length})</span>
          </h3>
          {satellites.length === 0 ? (
            <div className="p-6 bg-[#1e3a5f]/40 border border-cyan-500/20 rounded-xl text-center text-sm text-slate-400">
              No satellites linked to this mission.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {satellites.map((s) => (
                <div
                  key={s.satellite_id}
                  className="bg-[#1e3a5f]/60 hover:bg-[#1e3a5f]/90 border border-cyan-500/20 hover:border-cyan-500/50 rounded-xl p-4 transition-all"
                >
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-bold text-white text-base">{s.satellite_name}</h4>
                    <span className="text-xs px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800">
                      {s.status || 'Active'}
                    </span>
                  </div>
                  {s.image_url && (
                    <img
                      src={s.image_url}
                      alt={s.satellite_name}
                      className="w-full h-32 object-cover rounded mb-3 border border-cyan-900"
                    />
                  )}
                  <div className="text-xs space-y-1.5 text-white/80">
                    <p>Type: <span className="font-semibold text-cyan-300">{s.satellite_type}</span></p>
                    <p>Battery: <span className="font-semibold text-cyan-300">{s.current_battery_percentage}%</span></p>
                    <p>NORAD ID: <span className="font-mono text-cyan-200">{s.norad_id || 'N/A'}</span></p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Linked Ground Stations */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-cyan-400 flex items-center justify-between pb-2 border-b border-cyan-500/30">
            <span>📡 Telemetry & Tracking Stations</span>
            <span className="text-sm font-normal text-cyan-300">({ground_stations.length})</span>
          </h3>
          {ground_stations.length === 0 ? (
            <div className="p-6 bg-[#1e3a5f]/40 border border-cyan-500/20 rounded-xl text-center text-sm text-slate-400">
              No ground stations linked to this mission.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {ground_stations.map((gs) => (
                <div
                  key={gs.station_id || gs.ground_station_id}
                  className="bg-[#1e3a5f]/60 hover:bg-[#1e3a5f]/90 border border-cyan-500/20 hover:border-cyan-500/50 rounded-xl p-4 transition-all"
                >
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-bold text-white text-base">{gs.station_name}</h4>
                    <span className="text-xs px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
                      {gs.status || 'Active'}
                    </span>
                  </div>
                  {gs.image_url && (
                    <img
                      src={gs.image_url}
                      alt={gs.station_name}
                      className="w-full h-32 object-cover rounded mb-3 border border-cyan-900"
                    />
                  )}
                  <div className="text-xs space-y-1.5 text-white/80">
                    <p>Station Code: <span className="font-semibold text-cyan-300">{gs.station_code || 'N/A'}</span></p>
                    <p>Country: <span className="font-semibold text-cyan-300">{gs.country || 'N/A'}</span></p>
                    <p>Uptime: <span className="font-semibold text-cyan-300">{gs.uptime_percentage}%</span></p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Anomalies & Crew Logs Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Anomalies */}
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-cyan-400 flex items-center justify-between pb-2 border-b border-cyan-500/30">
              <span>⚠️ Recorded Anomalies</span>
              <span className="text-sm font-normal text-cyan-300">({anomalies.length})</span>
            </h3>
            {anomalies.length === 0 ? (
              <div className="p-6 bg-[#1e3a5f]/40 border border-cyan-500/20 rounded-xl text-center text-sm text-slate-400">
                No recorded anomalies.
              </div>
            ) : (
              <div className="space-y-3">
                {anomalies.map((a) => (
                  <div
                    key={a.anomaly_id}
                    className="bg-[#1e3a5f]/60 border border-cyan-500/20 rounded-xl p-4 text-xs space-y-1 text-white/90"
                  >
                    <div className="flex justify-between font-bold text-sm text-white">
                      <span>{a.anomaly_type}</span>
                      <span className="text-amber-400">{a.severity}</span>
                    </div>
                    <p className="text-slate-300 pt-1">{a.description || 'No description'}</p>
                    <div className="flex justify-between text-[11px] text-cyan-400/80 pt-2 border-t border-cyan-900/40">
                      <span>Status: {a.is_resolved ? 'Resolved' : 'Unresolved'}</span>
                      <span>{a.detected_at ? new Date(a.detected_at).toLocaleDateString() : ''}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Crew Logs */}
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-cyan-400 flex items-center justify-between pb-2 border-b border-cyan-500/30">
              <span>📝 Crew Logs</span>
              <span className="text-sm font-normal text-cyan-300">({crew_logs.length})</span>
            </h3>
            {crew_logs.length === 0 ? (
              <div className="p-6 bg-[#1e3a5f]/40 border border-cyan-500/20 rounded-xl text-center text-sm text-slate-400">
                No crew activity recorded for this mission.
              </div>
            ) : (
              <div className="space-y-3">
                {crew_logs.map((cl) => (
                  <div
                    key={cl.log_id}
                    className="bg-[#1e3a5f]/60 border border-cyan-500/20 rounded-xl p-4 text-xs space-y-1 text-white/90"
                  >
                    <div className="flex justify-between font-bold text-sm text-white">
                      <span>{cl.crew_member_name || 'Crew Member'}</span>
                      <span className="text-cyan-300 font-normal">{cl.crew_member_role || 'Specialist'}</span>
                    </div>
                    <p className="text-slate-300 pt-1">{cl.log_description || 'No description'}</p>
                    <div className="flex justify-between text-[11px] text-cyan-400/80 pt-2 border-t border-cyan-900/40">
                      <span>{cl.activity_type || 'Activity'}</span>
                      <span>{cl.log_date ? new Date(cl.log_date).toLocaleDateString() : ''}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
