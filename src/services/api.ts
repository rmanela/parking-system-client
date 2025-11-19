import { auth } from '../firebase/config';

const API_BASE_URL = '/api';

// Helper function to get the current auth token
async function getAuthToken(): Promise<string | null> {
  const user = auth.currentUser;
  if (!user) return null;
  
  try {
    const token = await user.getIdToken();
    return token;
  } catch (error) {
    console.error('Error getting token:', error);
    return null;
  }
}

// Generic API call function with automatic token injection
async function apiCall<T>(
  endpoint: string, 
  options: RequestInit = {}
): Promise<T> {
  const token = await getAuthToken();
  
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  // Add auth token if available
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: response.statusText }));
    throw new Error(error.message || `HTTP error! status: ${response.status}`);
  }

  return response.json();
}

// ============= User API =============

export const userAPI = {
  // Get current user profile
  getProfile: () => 
    apiCall<any>('/users/me'),

  // Update user profile
  updateProfile: (data: any) =>
    apiCall<any>('/users/me', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  // Create new user
  createUser: (userData: any) =>
    apiCall<any>('/users', {
      method: 'POST',
      body: JSON.stringify(userData),
    }),

  // Update credit card
  updateCreditCard: (data: any) =>
    apiCall<any>('/users/me/credit-card', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
};

// ============= Vehicles API =============

export const vehiclesAPI = {
  // Get all user vehicles
  getVehicles: () =>
    apiCall<any>('/users/me/vehicles'),

  // Add new vehicle
  addVehicle: (vehicleData: any) =>
    apiCall<any>('/users/me/vehicles', {
      method: 'POST',
      body: JSON.stringify(vehicleData),
    }),

  // Update vehicle
  updateVehicle: (vehicleId: string, vehicleData: any) =>
    apiCall<any>(`/users/me/vehicles/${vehicleId}`, {
      method: 'PUT',
      body: JSON.stringify(vehicleData),
    }),

  // Delete vehicle
  deleteVehicle: (vehicleId: string) =>
    apiCall<any>(`/users/me/vehicles/${vehicleId}`, {
      method: 'DELETE',
    }),
};

// ============= Parking Sessions API =============

export const sessionsAPI = {
  // Start new parking session
  startSession: (parkingId: string, vehicleId: string) =>
    apiCall<any>('/sessions/start', {
      method: 'POST',
      body: JSON.stringify({ parkingId, vehicleId }),
    }),

  // Get active session
  getActiveSession: () =>
    apiCall<any>('/sessions/active'),

  // End parking session
  endSession: (sessionId: string) =>
    apiCall<any>(`/sessions/${sessionId}/end`, {
      method: 'PUT',
    }),

  // Get parking history
  getHistory: (limit?: number) =>
    apiCall<any>(`/sessions/history${limit ? `?limit=${limit}` : ''}`),

  // Get specific session
  getSession: (sessionId: string) =>
    apiCall<any>(`/sessions/${sessionId}`),
};

// ============= Parking API (existing, no auth required) =============

export const parkingAPI = {
  // Find nearest parking
  findNearest: (address: string) =>
    fetch(`${API_BASE_URL}/nearest-parking`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ address }),
    }).then(res => res.json()),

  // Get all parkings
  getAllParkings: () =>
    fetch(`${API_BASE_URL}/all-parkings`)
      .then(res => res.json()),
};
