import React, { useEffect, useState } from 'react';
import { fetchTelemetryDetails } from '../../services/api';

export default function TelemetryDetailModal({ telemetryId, onClose }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    async function load() {
      try {
        setLoading(true);
        const res = await fetchTelemetryDetails(telemetryId);
        if (isMounted) setData(res);
      } catch (err) {
        if (isMounted) setError(err.message || 'Error loading telemetry packet');
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    load();
    return () => { isMounted = false; };
  }, [telemetryId]);

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <div className="text-cyan-400 font-semibold text-lg flex items-center space-x-3">
          <svg className="animate-spin h-6 w-6 text-cyan-400" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
          </svg>
          <span>Parsing telemetry packet...</span>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <div className="bg-[#1a2841] border border-red-500/30 rounded-xl p-8 max-w-md w-full text-center text-white">
          <p className="text-red-400 font-medium mb-4">{error || 'Telemetry packet not found'}</p>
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

  const telem = data.telemetry || data;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#1a2841]/95 backdrop-blur-md text-[#e0e0e0] p-4 sm:p-8 animate-fade-in">
      <div className="max-w-3xl mx-auto space-y-8 pb-12">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 border-b-2 border-cyan-500/30 gap-4">
          <div>
            <div className="flex items-center space-x-3">
              <h1 className="text-3xl font-extrabold text-white tracking-tight">
                📈 Telemetry Packet #{telem.telemetry_id}
              </h1>
              <span className="text-xs px-2.5 py-1 rounded bg-cyan-950 text-cyan-400 border border-cyan-800 font-mono">
                Sat #{telem.satellite_id}
              </span>
            </div>
            <p className="text-sm text-cyan-400/80 mt-1">Satellite downlink flight diagnostics</p>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-[#1e3a5f] hover:bg-cyan-500 hover:text-[#1e3a5f] text-cyan-400 border border-cyan-400/60 rounded-lg text-sm font-semibold transition-all shadow-sm"
          >
            ← Back to Telemetry
          </button>
        </div>

        {/* Info Grid */}
        <div className="bg-[#1e3a5f]/80 border border-cyan-500/20 rounded-xl p-6 backdrop-blur-md space-y-4">
          <h3 className="text-cyan-400 font-bold text-lg pb-3 border-b border-cyan-500/30">
            Orbital & Environmental Metrics
          </h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-[#90caf9] font-medium block">Altitude:</span>
              <span className="text-white font-bold text-lg mt-0.5 inline-block">{telem.altitude || 'N/A'} km</span>
            </div>
            <div>
              <span className="text-[#90caf9] font-medium block">Velocity:</span>
              <span className="text-white font-bold text-lg mt-0.5 inline-block">{telem.velocity || 'N/A'} m/s</span>
            </div>
            <div>
              <span className="text-[#90caf9] font-medium block">CPU Temperature:</span>
              <span className="text-cyan-300 font-bold text-lg mt-0.5 inline-block">{telem.cpu_temperature_celsius || 'N/A'} °C</span>
            </div>
            <div>
              <span className="text-[#90caf9] font-medium block">Signal Strength:</span>
              <span className="text-cyan-300 font-bold text-lg mt-0.5 inline-block">{telem.signal_strength_dbm || 'N/A'} dBm</span>
            </div>
            <div>
              <span className="text-[#90caf9] font-medium block">Link Quality:</span>
              <span className="text-emerald-400 font-bold text-lg mt-0.5 inline-block">{telem.link_quality_percentage || 'N/A'}%</span>
            </div>
            <div>
              <span className="text-[#90caf9] font-medium block">Battery Level:</span>
              <span className="text-emerald-400 font-bold text-lg mt-0.5 inline-block">{telem.battery_percentage || 0}%</span>
            </div>
          </div>

          <div className="pt-4 border-t border-cyan-900/40">
            <div className="flex justify-between text-xs text-[#90caf9] mb-1.5 font-medium">
              <span>Battery Reserve Indicator</span>
              <span className="text-white font-bold">{telem.battery_percentage || 0}%</span>
            </div>
            <div className="w-full bg-slate-900/80 rounded-full h-3 border border-cyan-800">
              <div
                className="bg-emerald-400 h-2.5 rounded-full transition-all"
                style={{ width: `${Math.min(100, Math.max(0, telem.battery_percentage || 0))}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
