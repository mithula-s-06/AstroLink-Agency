import React, { useEffect, useState } from 'react';
import { fetchSatelliteDetails } from '../../services/api';

export default function SatelliteDetailModal({ satelliteId, onClose }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    async function load() {
      try {
        setLoading(true);
        const res = await fetchSatelliteDetails(satelliteId);
        if (isMounted) setData(res);
      } catch (err) {
        if (isMounted) setError(err.message || 'Error loading satellite details');
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    load();
    return () => { isMounted = false; };
  }, [satelliteId]);

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <div className="text-cyan-400 font-semibold text-lg flex items-center space-x-3">
          <svg className="animate-spin h-6 w-6 text-cyan-400" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
          </svg>
          <span>Retrieving satellite orbital elements...</span>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <div className="bg-[#1a2841] border border-red-500/30 rounded-xl p-8 max-w-md w-full text-center text-white">
          <p className="text-red-400 font-medium mb-4">{error || 'Satellite not found'}</p>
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

  const { satellite = {}, telemetry = [], anomalies = [] } = data;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#1a2841]/95 backdrop-blur-md text-[#e0e0e0] p-4 sm:p-8 animate-fade-in">
      <div className="max-w-5xl mx-auto space-y-8 pb-12">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 border-b-2 border-cyan-500/30 gap-4">
          <div>
            <div className="flex items-center space-x-3">
              <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                {satellite.satellite_name}
              </h1>
              <span className="text-xs px-2.5 py-1 rounded bg-cyan-950 text-cyan-400 border border-cyan-800 font-mono">
                NORAD #{satellite.norad_id || 'N/A'}
              </span>
            </div>
            <p className="text-sm text-cyan-400/80 mt-1">Satellite technical specifications & orbital telemetry</p>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-[#1e3a5f] hover:bg-cyan-500 hover:text-[#1e3a5f] text-cyan-400 border border-cyan-400/60 rounded-lg text-sm font-semibold transition-all shadow-sm"
          >
            ← Back to Satellites
          </button>
        </div>

        {/* Main Image */}
        {satellite.image_url && (
          <div className="w-full max-h-96 rounded-xl overflow-hidden border border-cyan-500/20 shadow-2xl bg-black/40">
            <img
              src={satellite.image_url}
              alt={satellite.satellite_name}
              className="w-full h-80 sm:h-96 object-cover"
            />
          </div>
        )}

        {/* Technical Specs & Power Systems */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#1e3a5f]/80 border border-cyan-500/20 rounded-xl p-6 backdrop-blur-md">
            <h3 className="text-cyan-400 font-bold text-lg pb-3 border-b border-cyan-500/30 mb-4">
              Orbital Specifications
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between py-1 border-b border-cyan-900/30">
                <span className="text-[#90caf9] font-medium">Orbit Type:</span>
                <span className="text-white font-semibold">{satellite.satellite_type || 'LEO'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-cyan-900/30">
                <span className="text-[#90caf9] font-medium">Status:</span>
                <span className="text-cyan-300 font-semibold">{satellite.status || 'In Orbit'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-cyan-900/30">
                <span className="text-[#90caf9] font-medium">Launch Date:</span>
                <span className="text-white font-semibold">
                  {satellite.launch_date ? new Date(satellite.launch_date).toLocaleDateString() : 'N/A'}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-cyan-900/30">
                <span className="text-[#90caf9] font-medium">Weight:</span>
                <span className="text-white font-semibold">{satellite.weight_kg ? `${satellite.weight_kg} kg` : 'N/A'}</span>
              </div>
            </div>
          </div>

          <div className="bg-[#1e3a5f]/80 border border-cyan-500/20 rounded-xl p-6 backdrop-blur-md">
            <h3 className="text-cyan-400 font-bold text-lg pb-3 border-b border-cyan-500/30 mb-4">
              Power & Systems
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between py-1 border-b border-cyan-900/30">
                <span className="text-[#90caf9] font-medium">Operational Life:</span>
                <span className="text-white font-semibold">{satellite.operational_life_years || 5} years</span>
              </div>
              <div className="flex justify-between py-1 border-b border-cyan-900/30">
                <span className="text-[#90caf9] font-medium">Assigned Mission:</span>
                <span className="text-white font-semibold">
                  {satellite.mission_name ? satellite.mission_name : satellite.mission_id ? `Mission #${satellite.mission_id}` : 'Unassigned'}
                </span>
              </div>
              <div className="pt-2">
                <div className="flex justify-between text-xs text-[#90caf9] mb-1.5 font-medium">
                  <span>Battery Reserve</span>
                  <span className="text-white font-bold">{satellite.current_battery_percentage || 0}%</span>
                </div>
                <div className="w-full bg-slate-900/80 rounded-full h-3 border border-cyan-800">
                  <div
                    className="bg-cyan-400 h-2.5 rounded-full transition-all"
                    style={{ width: `${Math.min(100, Math.max(0, satellite.current_battery_percentage || 0))}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Telemetry Stream */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-cyan-400 flex items-center justify-between pb-2 border-b border-cyan-500/30">
            <span>📈 Downlink Telemetry History</span>
            <span className="text-sm font-normal text-cyan-300">({telemetry?.length || 0})</span>
          </h3>
          {(!telemetry || telemetry.length === 0) ? (
            <div className="p-6 bg-[#1e3a5f]/40 border border-cyan-500/20 rounded-xl text-center text-sm text-slate-400">
              No recent telemetry readings recorded for this satellite.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {telemetry.map((t) => (
                <div
                  key={t.telemetry_id}
                  className="bg-[#1e3a5f]/60 border border-cyan-500/20 rounded-xl p-4 text-xs space-y-1.5 text-white/90"
                >
                  <div className="flex justify-between font-bold text-sm text-white">
                    <span>Packet #{t.telemetry_id}</span>
                    <span className="text-cyan-300">{t.battery_percentage}% Bat</span>
                  </div>
                  <p>Altitude: <span className="text-cyan-200">{t.altitude || 'N/A'} km</span></p>
                  <p>Velocity: <span className="text-cyan-200">{t.velocity || 'N/A'} m/s</span></p>
                  <p>CPU Temp: <span className="text-cyan-200">{t.cpu_temperature_celsius || 'N/A'} °C</span></p>
                  <p>Signal: <span className="text-cyan-200">{t.signal_strength_dbm || 'N/A'} dBm</span></p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
