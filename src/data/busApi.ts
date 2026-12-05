const BUS_API_URL = 'http://localhost:5000/api'; 

// Add this at the top of busApi.ts
export const authFetch = async (url: string, options: RequestInit = {}) => {
  // You would get your token here (e.g., from localStorage)
  const token = localStorage.getItem('token'); 
  
  const headers = {
    ...options.headers,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  return fetch(url, { ...options, headers });
};

export const getVehiclesFromBackend = async () => {
  const response = await fetch(`${BUS_API_URL}/vehicles`);
  if (!response.ok) throw new Error('Failed to fetch vehicles');
  return response.json();
};

export const addVehicleToBackend = async (vehicle: any) => {
  const response = await fetch(`${BUS_API_URL}/vehicles`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(vehicle),
  });
  if (!response.ok) throw new Error('Failed to add vehicle');
  return response.json();
};

export const updateVehicleInBackend = async (id: string, vehicle: any) => {
  const response = await fetch(`${BUS_API_URL}/vehicles/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(vehicle),
  });
  if (!response.ok) throw new Error('Failed to update vehicle');
  return response.json();
};

export const deleteVehicleInBackend = async (id: string) => {
  const response = await fetch(`${BUS_API_URL}/vehicles/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete vehicle');
  return response.json();
}; 



// --- DRIVERS API ---
export const getDriversFromBackend = async () => {
  const response = await fetch(`${BUS_API_URL}/drivers`);
  if (!response.ok) throw new Error('Failed to fetch drivers');
  return response.json();
};

export const addDriverToBackend = async (driver: any) => {
  const response = await fetch(`${BUS_API_URL}/drivers`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(driver),
  });
  if (!response.ok) throw new Error('Failed to add driver');
  return response.json();
};

export const updateDriverInBackend = async (id: string, driver: any) => {
  const response = await fetch(`${BUS_API_URL}/drivers/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(driver),
  });
  if (!response.ok) throw new Error('Failed to update driver');
  return response.json();
};

export const deleteDriverInBackend = async (id: string) => {
  const response = await fetch(`${BUS_API_URL}/drivers/${id}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete driver');
  return response.json();
};   




// --- ROUTES API ---
export const getRoutesFromBackend = async () => {
  const response = await fetch(`${BUS_API_URL}/routes`);
  if (!response.ok) throw new Error('Failed to fetch routes');
  return response.json();
};

export const addRouteToBackend = async (route: any) => {
  const response = await fetch(`${BUS_API_URL}/routes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(route),
  });
  if (!response.ok) throw new Error('Failed to add route');
  return response.json();
};  


// src/data/busApi.ts (Add at the bottom)

// --- STOPS API ---
export const addStopToBackend = async (routeId: string, stopData: any) => {
  const response = await fetch(`${BUS_API_URL}/routes/${routeId}/stops`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(stopData),
  });
  if (!response.ok) throw new Error('Failed to add stop');
  return response.json();
}; 
 


// --- TRIPS API ---
export const getTripsFromBackend = async () => {
  const response = await fetch(`${BUS_API_URL}/trips`);
  if (!response.ok) throw new Error('Failed to fetch trips');
  return response.json();
};

export const addTripToBackend = async (trip: any) => {
  const response = await fetch(`${BUS_API_URL}/trips`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(trip),
  });
  if (!response.ok) throw new Error('Failed to add trip');
  return response.json();
}; 


// --- ATTENDANCE API ---
export const getAttendanceFromBackend = async () => {
  const response = await fetch(`${BUS_API_URL}/attendance`);
  if (!response.ok) throw new Error('Failed to fetch attendance');
  return response.json();
};

export const saveAttendanceToBackend = async (log: any) => {
  const response = await fetch(`${BUS_API_URL}/attendance`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(log),
  });
  if (!response.ok) throw new Error('Failed to save attendance');
  return response.json();
}; 



// --- NOTIFICATIONS API ---
export const getNotificationsFromBackend = async () => {
  const response = await fetch(`${BUS_API_URL}/notifications`);
  if (!response.ok) throw new Error('Failed to fetch notifications');
  return response.json();
};

export const sendNotificationToBackend = async (payload: any) => {
  const response = await fetch(`${BUS_API_URL}/notifications/send`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!response.ok) throw new Error('Failed to send notification');
  return response.json();
};

export const retryNotificationInBackend = async (id: string) => {
  const response = await fetch(`${BUS_API_URL}/notifications/retry/${id}`, {
    method: 'PUT',
  });
  if (!response.ok) throw new Error('Failed to retry notification');
  return response.json();
};  


// --- FEES API ---
export const getFeesFromBackend = async () => {
  const response = await fetch(`${BUS_API_URL}/fees`);
  if (!response.ok) throw new Error('Failed to fetch fees');
  return response.json();
};

export const updateFeeInBackend = async (id: string, status: string) => {
  const response = await fetch(`${BUS_API_URL}/fees/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  if (!response.ok) throw new Error('Failed to update fee status');
  return response.json();
}; 


export const addFeeToBackend = async (fee: any) => {
  const response = await fetch(`${BUS_API_URL}/fees`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(fee),
  });
  if (!response.ok) throw new Error('Failed to add fee');
  return response.json();
}; 


// --- REPORTS API ---
export const getReportsSummary = async (busId: string = 'all') => {
  // Append ?busId=... to the URL
  const url = busId === 'all' 
    ? `${BUS_API_URL}/reports/summary` 
    : `${BUS_API_URL}/reports/summary?busId=${busId}`;

  const response = await fetch(url);
  if (!response.ok) throw new Error('Failed to fetch reports');
  return response.json();
};