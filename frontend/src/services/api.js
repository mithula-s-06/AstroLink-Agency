const API_BASE = '/api';

export function getAuthToken() {
  const user = localStorage.getItem('user');
  if (!user) return null;
  try {
    const userData = JSON.parse(user);
    return userData.token;
  } catch (e) {
    return null;
  }
}

export function getAuthHeaders() {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

// Authentication
export async function apiLogin(username, password) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const errorMsg = data.message || (data.errors && data.errors.map(e => e.msg).join(', ')) || 'Login failed';
    throw new Error(errorMsg);
  }
  return data;
}

export async function apiSignup(payload) {
  const res = await fetch(`${API_BASE}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const errorMsg = data.message || (data.errors && data.errors.map(e => e.msg).join(', ')) || 'Signup failed';
    throw new Error(errorMsg);
  }
  return data;
}

// Organizations
export async function fetchOrganizations() {
  const res = await fetch(`${API_BASE}/organizations`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  const data = await res.json();
  return data.data || [];
}

// Missions
export async function fetchMissions() {
  const res = await fetch(`${API_BASE}/missions`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  const data = await res.json();
  return data.data || [];
}

export async function fetchMissionDetails(missionId) {
  const res = await fetch(`${API_BASE}/missions/${missionId}`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  const data = await res.json();
  return data.data || null;
}

export async function createMission(missionData) {
  const res = await fetch(`${API_BASE}/missions`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(missionData),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Failed to create mission');
  return data;
}

export async function updateMission(missionId, missionData) {
  const res = await fetch(`${API_BASE}/missions/${missionId}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(missionData),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Failed to update mission');
  return data;
}

export async function deleteMission(missionId) {
  const res = await fetch(`${API_BASE}/missions/${missionId}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Failed to delete mission');
  return data;
}

// Satellites
export async function fetchSatellites() {
  const res = await fetch(`${API_BASE}/satellites`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  const data = await res.json();
  return data.data || [];
}

export async function fetchSatelliteDetails(satelliteId) {
  const res = await fetch(`${API_BASE}/satellites/${satelliteId}`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  const data = await res.json();
  return data.data || null;
}

export async function createSatellite(satelliteData) {
  const cleanData = { ...satelliteData };
  if (cleanData.weight_kg) cleanData.weight_kg = parseFloat(cleanData.weight_kg);
  if (cleanData.current_battery_percentage) cleanData.current_battery_percentage = parseFloat(cleanData.current_battery_percentage);
  if (cleanData.operational_life_years) cleanData.operational_life_years = parseInt(cleanData.operational_life_years);
  if (cleanData.mission_id) cleanData.mission_id = parseInt(cleanData.mission_id);

  const res = await fetch(`${API_BASE}/satellites`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(cleanData),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Failed to create satellite');
  return data;
}

export async function updateSatellite(satelliteId, satelliteData) {
  const cleanData = { ...satelliteData };
  if (cleanData.weight_kg) cleanData.weight_kg = parseFloat(cleanData.weight_kg);
  if (cleanData.current_battery_percentage) cleanData.current_battery_percentage = parseFloat(cleanData.current_battery_percentage);
  if (cleanData.operational_life_years) cleanData.operational_life_years = parseInt(cleanData.operational_life_years);
  if (cleanData.mission_id) cleanData.mission_id = parseInt(cleanData.mission_id);

  const res = await fetch(`${API_BASE}/satellites/${satelliteId}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(cleanData),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Failed to update satellite');
  return data;
}

export async function deleteSatellite(satelliteId) {
  const res = await fetch(`${API_BASE}/satellites/${satelliteId}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Failed to delete satellite');
  return data;
}

// Ground Stations
export async function fetchGroundStations() {
  const res = await fetch(`${API_BASE}/groundstations`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  const data = await res.json();
  return data.data || [];
}

export async function fetchGroundStationDetails(stationId) {
  const res = await fetch(`${API_BASE}/groundstations/${stationId}`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  const data = await res.json();
  return data.data || null;
}

export async function createGroundStation(stationData) {
  const res = await fetch(`${API_BASE}/groundstations`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(stationData),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Failed to create ground station');
  return data;
}

export async function updateGroundStation(stationId, stationData) {
  const res = await fetch(`${API_BASE}/groundstations/${stationId}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(stationData),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Failed to update ground station');
  return data;
}

export async function deleteGroundStation(stationId) {
  const res = await fetch(`${API_BASE}/groundstations/${stationId}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Failed to delete ground station');
  return data;
}

// Anomalies
export async function fetchAnomalies() {
  const res = await fetch(`${API_BASE}/anomalies`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  const data = await res.json();
  return data.data || [];
}

export async function fetchAnomalyDetails(anomalyId) {
  const res = await fetch(`${API_BASE}/anomalies/${anomalyId}`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  const data = await res.json();
  return data.data || null;
}

export async function createAnomaly(anomalyData) {
  const res = await fetch(`${API_BASE}/anomalies`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(anomalyData),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Failed to create anomaly');
  return data;
}

export async function updateAnomaly(anomalyId, anomalyData) {
  const res = await fetch(`${API_BASE}/anomalies/${anomalyId}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(anomalyData),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Failed to update anomaly');
  return data;
}

export async function deleteAnomaly(anomalyId) {
  const res = await fetch(`${API_BASE}/anomalies/${anomalyId}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Failed to delete anomaly');
  return data;
}

// Crew Logs
export async function fetchCrewLogs() {
  const res = await fetch(`${API_BASE}/crewlogs`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  const data = await res.json();
  return data.data || [];
}

export async function fetchCrewLogDetails(logId) {
  const res = await fetch(`${API_BASE}/crewlogs/${logId}`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  const data = await res.json();
  return data.data || null;
}

export async function createCrewLog(logData) {
  const res = await fetch(`${API_BASE}/crewlogs`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(logData),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Failed to create crew log');
  return data;
}

export async function updateCrewLog(logId, logData) {
  const res = await fetch(`${API_BASE}/crewlogs/${logId}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(logData),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Failed to update crew log');
  return data;
}

export async function deleteCrewLog(logId) {
  const res = await fetch(`${API_BASE}/crewlogs/${logId}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Failed to delete crew log');
  return data;
}

// Telemetry
export async function fetchTelemetry() {
  const res = await fetch(`${API_BASE}/telemetry`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  const data = await res.json();
  return data.data || [];
}

export async function fetchTelemetryDetails(telemetryId) {
  const res = await fetch(`${API_BASE}/telemetry/${telemetryId}`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  const data = await res.json();
  return data.data || null;
}

export async function createTelemetry(telemetryData) {
  const res = await fetch(`${API_BASE}/telemetry`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(telemetryData),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Failed to create telemetry');
  return data;
}

export async function updateTelemetry(telemetryId, telemetryData) {
  const res = await fetch(`${API_BASE}/telemetry/${telemetryId}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(telemetryData),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Failed to update telemetry');
  return data;
}

export async function deleteTelemetry(telemetryId) {
  const res = await fetch(`${API_BASE}/telemetry/${telemetryId}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Failed to delete telemetry');
  return data;
}

// Users
export async function fetchUsers() {
  const res = await fetch(`${API_BASE}/users`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  const data = await res.json();
  return data.data || [];
}

export async function updateUserRole(userId, role) {
  const res = await fetch(`${API_BASE}/users/${userId}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify({ role }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Failed to update user role');
  return data;
}

export async function deleteUser(userId) {
  const res = await fetch(`${API_BASE}/users/${userId}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Failed to delete user');
  return data;
}

// Image Uploads
export async function uploadImageFile(file, entityType) {
  const token = getAuthToken();
  const formData = new FormData();
  formData.append('image', file);

  const res = await fetch(`${API_BASE}/uploads/${entityType}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Upload failed');
  return data;
}

export async function quickSaveImageUrl(entityType, id, imageUrl) {
  if (entityType === 'missions') {
    return updateMission(id, { image_url: imageUrl });
  } else if (entityType === 'satellites') {
    return updateSatellite(id, { image_url: imageUrl });
  } else if (entityType === 'groundstations') {
    return updateGroundStation(id, { image_url: imageUrl });
  }
}
