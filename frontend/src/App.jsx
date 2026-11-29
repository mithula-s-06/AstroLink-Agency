import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from './context/AuthContext';
import { useToast } from './context/ToastContext';

// Services
import {
  fetchMissions,
  fetchSatellites,
  fetchGroundStations,
  fetchAnomalies,
  fetchCrewLogs,
  fetchTelemetry,
  fetchOrganizations,
  fetchUsers,
} from './services/api';

// Layout
import Navbar from './components/layout/Navbar';
import Sidebar from './components/layout/Sidebar';

// Auth Views
import LoginView from './components/auth/LoginView';
import SignupView from './components/auth/SignupView';

// App Views
import OverviewView from './components/views/OverviewView';
import MissionsView from './components/views/MissionsView';
import SatellitesView from './components/views/SatellitesView';
import GroundStationsView from './components/views/GroundStationsView';
import AnomaliesView from './components/views/AnomaliesView';
import CrewLogsView from './components/views/CrewLogsView';
import TelemetryView from './components/views/TelemetryView';
import UsersView from './components/views/UsersView';

// Detail Modals
import MissionDetailModal from './components/details/MissionDetailModal';
import SatelliteDetailModal from './components/details/SatelliteDetailModal';
import GroundStationDetailModal from './components/details/GroundStationDetailModal';
import AnomalyDetailModal from './components/details/AnomalyDetailModal';
import CrewLogDetailModal from './components/details/CrewLogDetailModal';
import TelemetryDetailModal from './components/details/TelemetryDetailModal';

// Modals
import ImageModal from './components/modals/ImageModal';

export default function App() {
  const { user, isAdmin, loading: authLoading } = useAuth();
  const { showToast } = useToast();

  const [authMode, setAuthMode] = useState('login'); // 'login' | 'signup'
  const [currentView, setCurrentView] = useState('overview');

  // Application Data States
  const [missions, setMissions] = useState([]);
  const [satellites, setSatellites] = useState([]);
  const [groundStations, setGroundStations] = useState([]);
  const [anomalies, setAnomalies] = useState([]);
  const [crewLogs, setCrewLogs] = useState([]);
  const [telemetry, setTelemetry] = useState([]);
  const [organizations, setOrganizations] = useState([]);
  const [users, setUsers] = useState([]);

  const [dataLoading, setDataLoading] = useState(false);

  // Detail Modal State
  const [detailModal, setDetailModal] = useState(null); // { type, id }

  // Image Modal State
  const [imageModal, setImageModal] = useState({
    isOpen: false,
    type: 'mission',
    id: null,
  });

  // Fetch all dashboard data
  const loadAllData = useCallback(async () => {
    if (!user) return;
    setDataLoading(true);

    try {
      // Execute all fetches safely in parallel
      const [
        missionsRes,
        satellitesRes,
        stationsRes,
        anomaliesRes,
        crewLogsRes,
        telemetryRes,
        orgsRes,
        usersRes,
      ] = await Promise.allSettled([
        fetchMissions(),
        fetchSatellites(),
        fetchGroundStations(),
        fetchAnomalies(),
        fetchCrewLogs(),
        fetchTelemetry(),
        fetchOrganizations(),
        isAdmin ? fetchUsers() : Promise.resolve([]),
      ]);

      if (missionsRes.status === 'fulfilled') setMissions(missionsRes.value || []);
      if (satellitesRes.status === 'fulfilled') setSatellites(satellitesRes.value || []);
      if (stationsRes.status === 'fulfilled') setGroundStations(stationsRes.value || []);
      if (anomaliesRes.status === 'fulfilled') setAnomalies(anomaliesRes.value || []);
      if (crewLogsRes.status === 'fulfilled') setCrewLogs(crewLogsRes.value || []);
      if (telemetryRes.status === 'fulfilled') setTelemetry(telemetryRes.value || []);
      if (orgsRes.status === 'fulfilled') setOrganizations(orgsRes.value || []);
      if (usersRes.status === 'fulfilled') setUsers(usersRes.value || []);
    } catch (err) {
      console.error('Error loading data:', err);
      showToast('Error syncing some operational data', 'info');
    } finally {
      setDataLoading(false);
    }
  }, [user, isAdmin, showToast]);

  useEffect(() => {
    if (user) {
      loadAllData();
    }
  }, [user, loadAllData]);

  // Handlers for opening detail modals
  const handleOpenMissionDetail = (mission) => {
    setDetailModal({ type: 'mission', id: mission.mission_id });
  };

  const handleOpenSatelliteDetail = (sat) => {
    setDetailModal({ type: 'satellite', id: sat.satellite_id });
  };

  const handleOpenStationDetail = (station) => {
    const id = station.station_id || station.ground_station_id;
    setDetailModal({ type: 'groundstation', id });
  };

  const handleOpenAnomalyDetail = (anomaly) => {
    setDetailModal({ type: 'anomaly', id: anomaly.anomaly_id });
  };

  const handleOpenCrewLogDetail = (log) => {
    setDetailModal({ type: 'crewlog', id: log.log_id });
  };

  const handleOpenTelemetryDetail = (telem) => {
    setDetailModal({ type: 'telemetry', id: telem.telemetry_id });
  };

  // Image modal handler
  const handleOpenImageModal = (type, id) => {
    setImageModal({
      isOpen: true,
      type,
      id,
    });
  };

  const handleCloseImageModal = () => {
    setImageModal((prev) => ({ ...prev, isOpen: false }));
  };

  // If AuthContext is still reading localStorage
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#1a1f37] flex items-center justify-center text-white">
        <div className="flex items-center space-x-3 text-cyan-400 font-semibold text-lg">
          <svg className="animate-spin h-6 w-6 text-cyan-400" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
          </svg>
          <span>Initializing AstroLink Agency Operations...</span>
        </div>
      </div>
    );
  }

  // If not logged in, render Login or Signup
  if (!user) {
    if (authMode === 'signup') {
      return <SignupView onSwitchToLogin={() => setAuthMode('login')} />;
    }
    return <LoginView onSwitchToSignup={() => setAuthMode('signup')} />;
  }

  // Dashboard Overview Stats
  const dashboardStats = {
    missions: missions.length,
    satellites: satellites.length,
    anomalies: anomalies.length,
    stations: groundStations.length,
    crewlogs: crewLogs.length,
    telemetry: telemetry.length,
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />

      <div className="flex flex-1">
        <Sidebar currentView={currentView} onViewChange={setCurrentView} />

        <main className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full">
          {dataLoading && (
            <div className="mb-4 px-4 py-2 bg-blue-50 border border-blue-200 text-blue-700 text-xs rounded-lg flex items-center space-x-2 animate-pulse">
              <span>🛰️ Syncing telemetry with space operations ground network...</span>
            </div>
          )}

          {currentView === 'overview' && (
            <OverviewView stats={dashboardStats} onNavigate={setCurrentView} />
          )}

          {currentView === 'missions' && (
            <MissionsView
              missions={missions}
              organizations={organizations}
              onRefresh={loadAllData}
              onViewDetails={handleOpenMissionDetail}
              onOpenImageModal={handleOpenImageModal}
            />
          )}

          {currentView === 'satellites' && (
            <SatellitesView
              satellites={satellites}
              missions={missions}
              onRefresh={loadAllData}
              onViewDetails={handleOpenSatelliteDetail}
              onOpenImageModal={handleOpenImageModal}
            />
          )}

          {currentView === 'groundstations' && (
            <GroundStationsView
              groundStations={groundStations}
              missions={missions}
              onRefresh={loadAllData}
              onViewDetails={handleOpenStationDetail}
              onOpenImageModal={handleOpenImageModal}
            />
          )}

          {currentView === 'anomalies' && (
            <AnomaliesView
              anomalies={anomalies}
              missions={missions}
              satellites={satellites}
              onRefresh={loadAllData}
              onViewDetails={handleOpenAnomalyDetail}
            />
          )}

          {currentView === 'crewlogs' && (
            <CrewLogsView
              crewLogs={crewLogs}
              missions={missions}
              satellites={satellites}
              onRefresh={loadAllData}
              onViewDetails={handleOpenCrewLogDetail}
            />
          )}

          {currentView === 'telemetry' && (
            <TelemetryView
              telemetry={telemetry}
              satellites={satellites}
              onRefresh={loadAllData}
              onViewDetails={handleOpenTelemetryDetail}
            />
          )}

          {currentView === 'users' && (
            <UsersView users={users} onRefresh={loadAllData} />
          )}
        </main>
      </div>

      {/* Detail Views / Modals */}
      {detailModal?.type === 'mission' && (
        <MissionDetailModal
          missionId={detailModal.id}
          onClose={() => setDetailModal(null)}
          onOpenImageModal={handleOpenImageModal}
        />
      )}

      {detailModal?.type === 'satellite' && (
        <SatelliteDetailModal
          satelliteId={detailModal.id}
          onClose={() => setDetailModal(null)}
        />
      )}

      {detailModal?.type === 'groundstation' && (
        <GroundStationDetailModal
          stationId={detailModal.id}
          onClose={() => setDetailModal(null)}
        />
      )}

      {detailModal?.type === 'anomaly' && (
        <AnomalyDetailModal
          anomalyId={detailModal.id}
          onClose={() => setDetailModal(null)}
        />
      )}

      {detailModal?.type === 'crewlog' && (
        <CrewLogDetailModal
          logId={detailModal.id}
          onClose={() => setDetailModal(null)}
        />
      )}

      {detailModal?.type === 'telemetry' && (
        <TelemetryDetailModal
          telemetryId={detailModal.id}
          onClose={() => setDetailModal(null)}
        />
      )}

      {/* Shared Image Upload / URL Modal */}
      <ImageModal
        isOpen={imageModal.isOpen}
        onClose={handleCloseImageModal}
        entityType={imageModal.type}
        entityId={imageModal.id}
        onImageUpdated={loadAllData}
      />
    </div>
  );
}
