// API utility functions for SecureVision CCTV Dashboard

const API_BASE = '';

// Generic fetch wrapper
async function apiCall(endpoint, options = {}) {
  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });
    
    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error(`API call failed: ${endpoint}`, error);
    throw error;
  }
}

// Dashboard
export const getDashboard = () => apiCall('/api/dashboard');
export const getStats = () => apiCall('/api/stats');

// Cameras
export const getCameras = (filters = {}) => {
  const params = new URLSearchParams(filters);
  return apiCall(`/api/cameras?${params}`);
};

export const getCameraById = (id) => apiCall(`/api/cameras/${id}`);

export const controlPTZ = (cameraId, action) => 
  apiCall(`/api/cameras/${cameraId}/ptz`, {
    method: 'POST',
    body: JSON.stringify({ action }),
  });

export const takeSnapshot = (cameraId) =>
  apiCall(`/api/cameras/${cameraId}/snapshot`, {
    method: 'POST',
  });

export const controlRecording = (cameraId, action) =>
  apiCall(`/api/cameras/${cameraId}/record`, {
    method: 'POST',
    body: JSON.stringify({ action }),
  });

// Vehicles
export const getVehicles = (filters = {}) => {
  const params = new URLSearchParams(filters);
  return apiCall(`/api/vehicles?${params}`);
};

export const getVehicleByPlate = (plate) => apiCall(`/api/vehicles/${plate}`);

// Alerts
export const getAlerts = (filters = {}) => {
  const params = new URLSearchParams(filters);
  return apiCall(`/api/alerts?${params}`);
};

export const acknowledgeAlert = (alertId) =>
  apiCall(`/api/alerts/${alertId}/acknowledge`, {
    method: 'POST',
  });

export const resolveAlert = (alertId) =>
  apiCall(`/api/alerts/${alertId}/resolve`, {
    method: 'POST',
  });

// Districts
export const getDistricts = () => apiCall('/api/districts');

// Evidence
export const getEvidence = () => apiCall('/api/evidence');

// Reports
export const getReports = () => apiCall('/api/reports');

// Search
export const search = (query) => {
  const params = new URLSearchParams({ q: query });
  return apiCall(`/api/search?${params}`);
};
