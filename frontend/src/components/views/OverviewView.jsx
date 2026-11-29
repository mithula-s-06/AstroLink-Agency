import React from 'react';

export default function OverviewView({ stats, onNavigate }) {
  const statCards = [
    { id: 'missions', title: 'Total Missions', value: stats.missions, icon: '🚀' },
    { id: 'satellites', title: 'Active Satellites', value: stats.satellites, icon: '🛰️' },
    { id: 'anomalies', title: 'Anomalies', value: stats.anomalies, icon: '⚠️' },
    { id: 'groundstations', title: 'Ground Stations', value: stats.stations, icon: '📡' },
    { id: 'crewlogs', title: 'Crew Logs', value: stats.crewlogs, icon: '📝' },
    { id: 'telemetry', title: 'Telemetry', value: stats.telemetry, icon: '📈' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Dashboard Overview</h2>
        <p className="text-sm text-slate-500 mt-1">Real-time status of space operations and assets</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {statCards.map((card) => (
          <div
            key={card.id}
            onClick={() => onNavigate(card.id)}
            className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm hover:shadow-md hover:border-[#5b7cfa]/60 transition-all cursor-pointer flex items-center gap-5 group"
          >
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 flex items-center justify-center text-3xl group-hover:scale-105 transition-transform">
              {card.icon}
            </div>
            <div>
              <h3 className="text-sm font-medium text-slate-500">{card.title}</h3>
              <p className="text-3xl font-extrabold bg-gradient-to-r from-[#5b7cfa] to-[#9775fa] bg-clip-text text-transparent mt-1">
                {card.value}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* About Section */}
      <div className="bg-white rounded-2xl p-8 border border-slate-200/80 shadow-sm border-l-4 border-l-[#5b7cfa]">
        <h3 className="text-xl font-bold text-slate-800 mb-3">About AstroLink Agency</h3>
        <p className="text-slate-600 text-sm leading-relaxed mb-6">
          AstroLink Agency is a comprehensive space mission management platform designed to streamline the control and monitoring of satellite missions, ground operations, and crew activities across multiple organizations including ISRO, NASA, and ESA.
        </p>

        <h4 className="text-sm font-bold uppercase tracking-wider text-slate-700 mb-3">Key Features:</h4>
        <ul className="space-y-2 text-sm text-slate-600 ml-4 list-disc">
          <li>
            <strong className="text-slate-700">Mission Management:</strong> Plan, track, and manage complex space missions with budget tracking and status monitoring
          </li>
          <li>
            <strong className="text-slate-700">Satellite Operations:</strong> Monitor satellite health, battery status, operational life, and orbital information
          </li>
          <li>
            <strong className="text-slate-700">Ground Station Control:</strong> Manage ground stations worldwide with uptime tracking and antenna specifications
          </li>
          <li>
            <strong className="text-slate-700">Anomaly Detection:</strong> Track and respond to system anomalies with severity levels and automated alerts
          </li>
          <li>
            <strong className="text-slate-700">Crew Logging:</strong> Maintain detailed crew activity logs with timestamps, roles, and task documentation
          </li>
          <li>
            <strong className="text-slate-700">Telemetry Monitoring:</strong> Real-time satellite telemetry including altitude, velocity, temperature, and signal strength
          </li>
        </ul>

        <p className="text-slate-500 text-xs mt-6 pt-4 border-t border-slate-100">
          Use the navigation menu on the left to access different modules and manage your space operations efficiently.
        </p>
      </div>
    </div>
  );
}
