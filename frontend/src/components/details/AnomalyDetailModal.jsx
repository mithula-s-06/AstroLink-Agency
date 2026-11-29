import React, { useEffect, useState } from 'react';
import { fetchAnomalyDetails } from '../../services/api';

export default function AnomalyDetailModal({ anomalyId, onClose }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    async function load() {
      try {
        setLoading(true);
        const res = await fetchAnomalyDetails(anomalyId);
        if (isMounted) setData(res);
      } catch (err) {
        if (isMounted) setError(err.message || 'Error loading anomaly details');
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    load();
    return () => { isMounted = false; };
  }, [anomalyId]);

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <div className="text-cyan-400 font-semibold text-lg flex items-center space-x-3">
          <svg className="animate-spin h-6 w-6 text-cyan-400" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
          </svg>
          <span>Investigating telemetry anomaly...</span>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <div className="bg-[#1a2841] border border-red-500/30 rounded-xl p-8 max-w-md w-full text-center text-white">
          <p className="text-red-400 font-medium mb-4">{error || 'Anomaly report not found'}</p>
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

  const anom = data.anomaly || data;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#1a2841]/95 backdrop-blur-md text-[#e0e0e0] p-4 sm:p-8 animate-fade-in">
      <div className="max-w-3xl mx-auto space-y-8 pb-12">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 border-b-2 border-cyan-500/30 gap-4">
          <div>
            <div className="flex items-center space-x-3">
              <h1 className="text-3xl font-extrabold text-white tracking-tight">
                ⚠️ {anom.anomaly_type}
              </h1>
              <span className="text-xs px-2.5 py-1 rounded bg-cyan-950 text-cyan-400 border border-cyan-800 font-mono">
                Report #{anom.anomaly_id}
              </span>
            </div>
            <p className="text-sm text-cyan-400/80 mt-1">Telemetry incident investigation record</p>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-[#1e3a5f] hover:bg-cyan-500 hover:text-[#1e3a5f] text-cyan-400 border border-cyan-400/60 rounded-lg text-sm font-semibold transition-all shadow-sm"
          >
            ← Back to Anomalies
          </button>
        </div>

        {/* Info Grid */}
        <div className="bg-[#1e3a5f]/80 border border-cyan-500/20 rounded-xl p-6 backdrop-blur-md space-y-4">
          <h3 className="text-cyan-400 font-bold text-lg pb-3 border-b border-cyan-500/30">
            Incident Metadata
          </h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-[#90caf9] font-medium block">Severity:</span>
              <span className="text-amber-400 font-bold text-base mt-0.5 inline-block">{anom.severity || 'Medium'}</span>
            </div>
            <div>
              <span className="text-[#90caf9] font-medium block">Resolution Status:</span>
              <span className={`font-semibold mt-0.5 inline-block ${anom.is_resolved ? 'text-emerald-400' : 'text-rose-400'}`}>
                {anom.is_resolved ? '✓ Resolved' : '● Unresolved (Active)'}
              </span>
            </div>
            <div>
              <span className="text-[#90caf9] font-medium block">Detected Timestamp:</span>
              <span className="text-white mt-0.5 inline-block">
                {anom.detected_at ? new Date(anom.detected_at).toLocaleString() : 'N/A'}
              </span>
            </div>
            <div>
              <span className="text-[#90caf9] font-medium block">Associated Mission:</span>
              <span className="text-white mt-0.5 inline-block">
                {anom.mission_name || (anom.mission_id ? `Mission #${anom.mission_id}` : 'Unassigned')}
              </span>
            </div>
            <div>
              <span className="text-[#90caf9] font-medium block">Associated Satellite:</span>
              <span className="text-white mt-0.5 inline-block">
                {anom.satellite_name || (anom.satellite_id ? `Satellite #${anom.satellite_id}` : 'Unassigned')}
              </span>
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="bg-[#1e3a5f]/80 border border-cyan-500/20 rounded-xl p-6 backdrop-blur-md">
          <h3 className="text-cyan-400 font-bold text-lg pb-3 border-b border-cyan-500/30 mb-3">
            Detailed Diagnostic & Description
          </h3>
          <p className="text-white/90 text-sm leading-relaxed whitespace-pre-line">
            {anom.description || 'No detailed diagnostic description recorded for this incident.'}
          </p>
        </div>
      </div>
    </div>
  );
}
