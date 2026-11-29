import React, { useEffect, useState } from 'react';
import { fetchGroundStationDetails } from '../../services/api';

export default function GroundStationDetailModal({ stationId, onClose }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    async function load() {
      try {
        setLoading(true);
        const res = await fetchGroundStationDetails(stationId);
        if (isMounted) setData(res);
      } catch (err) {
        if (isMounted) setError(err.message || 'Error loading ground station details');
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    load();
    return () => { isMounted = false; };
  }, [stationId]);

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <div className="text-cyan-400 font-semibold text-lg flex items-center space-x-3">
          <svg className="animate-spin h-6 w-6 text-cyan-400" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
          </svg>
          <span>Establishing ground station link...</span>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <div className="bg-[#1a2841] border border-red-500/30 rounded-xl p-8 max-w-md w-full text-center text-white">
          <p className="text-red-400 font-medium mb-4">{error || 'Ground station not found'}</p>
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

  const station = data.ground_station || data.station || data;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#1a2841]/95 backdrop-blur-md text-[#e0e0e0] p-4 sm:p-8 animate-fade-in">
      <div className="max-w-4xl mx-auto space-y-8 pb-12">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 border-b-2 border-cyan-500/30 gap-4">
          <div>
            <div className="flex items-center space-x-3">
              <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                {station.station_name}
              </h1>
              <span className="text-xs px-2.5 py-1 rounded bg-cyan-950 text-cyan-400 border border-cyan-800 font-mono">
                {station.station_code || 'CODE-N/A'}
              </span>
            </div>
            <p className="text-sm text-cyan-400/80 mt-1">Ground tracking facility telemetry and antenna status</p>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-[#1e3a5f] hover:bg-cyan-500 hover:text-[#1e3a5f] text-cyan-400 border border-cyan-400/60 rounded-lg text-sm font-semibold transition-all shadow-sm"
          >
            ← Back to Ground Stations
          </button>
        </div>

        {/* Main Image */}
        {station.image_url && (
          <div className="w-full max-h-96 rounded-xl overflow-hidden border border-cyan-500/20 shadow-2xl bg-black/40">
            <img
              src={station.image_url}
              alt={station.station_name}
              className="w-full h-80 sm:h-96 object-cover"
            />
          </div>
        )}

        {/* Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#1e3a5f]/80 border border-cyan-500/20 rounded-xl p-6 backdrop-blur-md">
            <h3 className="text-cyan-400 font-bold text-lg pb-3 border-b border-cyan-500/30 mb-4">
              Geographic & Operational Info
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between py-1 border-b border-cyan-900/30">
                <span className="text-[#90caf9] font-medium">Country:</span>
                <span className="text-white font-semibold">{station.country || 'N/A'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-cyan-900/30">
                <span className="text-[#90caf9] font-medium">Station Code:</span>
                <span className="text-white font-semibold">{station.station_code || 'N/A'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-cyan-900/30">
                <span className="text-[#90caf9] font-medium">Status:</span>
                <span className="text-emerald-400 font-semibold">{station.status || 'Active'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-cyan-900/30">
                <span className="text-[#90caf9] font-medium">Coordinates:</span>
                <span className="text-white font-mono">
                  {station.latitude ? `${station.latitude}° N, ${station.longitude}° E` : 'N/A'}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-[#1e3a5f]/80 border border-cyan-500/20 rounded-xl p-6 backdrop-blur-md">
            <h3 className="text-cyan-400 font-bold text-lg pb-3 border-b border-cyan-500/30 mb-4">
              Antenna & Performance
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between py-1 border-b border-cyan-900/30">
                <span className="text-[#90caf9] font-medium">Antenna Type:</span>
                <span className="text-white font-semibold">{station.antenna_type || 'N/A'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-cyan-900/30">
                <span className="text-[#90caf9] font-medium">Assigned Mission ID:</span>
                <span className="text-white font-semibold">{station.mission_id ? `#${station.mission_id}` : 'Unassigned'}</span>
              </div>
              <div className="pt-2">
                <div className="flex justify-between text-xs text-[#90caf9] mb-1.5 font-medium">
                  <span>Facility Uptime</span>
                  <span className="text-white font-bold">{station.uptime_percentage || 0}%</span>
                </div>
                <div className="w-full bg-slate-900/80 rounded-full h-3 border border-cyan-800">
                  <div
                    className="bg-emerald-400 h-2.5 rounded-full transition-all"
                    style={{ width: `${Math.min(100, Math.max(0, station.uptime_percentage || 0))}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
