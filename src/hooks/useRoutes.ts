// src/hooks/useRoutes.ts
import { useState, useEffect } from 'react';
import { getRoutesFromBackend, addRouteToBackend, addStopToBackend } from '../data/busApi';
import { TransitRoute } from '../types';

export const useRoutes = (showToast: (msg: string) => void) => {
  const [routes, setRoutes] = useState<TransitRoute[]>([]);

  useEffect(() => {
    getRoutesFromBackend()
      .then((data) => {
        const formattedRoutes: TransitRoute[] = data.map((r: any) => ({
          id: r.id,
          code: r.name ? r.name.split(' ')[0] : 'RT-01', 
          name: r.name || 'Unnamed Route',
          shift: 'Both', 
          busCode: 'BUS-01', 
          driverName: 'Unassigned', 
          enrolledSeats: 0,
          totalSeats: 40,
          distanceKm: Number(r.distance_km || r.distanceKm) || 0, 
          estMinutes: 30,
          autoSync: true,
          stops: r.stops ? r.stops.map((s: any) => ({
            id: s.id,
            order: s.order,
            name: s.name,
            landmark: s.landmark,
            pickupTime: s.pickupTime || s.pickup_time,
            geofenceMeters: s.geofenceMeters || s.geofence_meters,
            studentCount: s.studentCount || s.student_count,
            isTerminal: s.isTerminal || s.is_terminal,
            lat: Number(s.lat),
            lng: Number(s.lng)
          })) : [],
        }));
        setRoutes(formattedRoutes);
      })
      .catch((err) => console.error("Failed to fetch routes:", err));
  }, []);

  const handleSaveRoute = async (route: TransitRoute) => {
    try {
      const exists = routes.some((r) => r.id === route.id);
      
      if (exists) {
        // Find the newest stop that was just added
        const newStop = route.stops[route.stops.length - 1];
        
        // Send it to the backend
        await addStopToBackend(route.id, newStop);

        // FIX 3: Force a new array reference so React re-renders the map
        setRoutes((prev) => 
          prev.map((r) => {
            if (r.id === route.id) {
              return { 
                ...route, 
                stops: [...route.stops] // Creates a new array reference
              };
            }
            return r;
          })
        );
        showToast("Stop added successfully!");
 
      } else {
        // --- THIS IS THE OLD LOGIC FOR CREATING A NEW ROUTE ---
        const backendRoute = {
          id: route.id,
          name: route.name,
          start_location: route.stops[0]?.name || 'Start', 
          end_location: route.stops[route.stops.length - 1]?.name || 'End',
          distance_km: route.distanceKm,
          status: 'Active',
          stops: route.stops.map(s => ({
            id: s.id,
            order: s.order,
            name: s.name,
            landmark: s.landmark,
            pickupTime: s.pickupTime,
            geofenceMeters: s.geofenceMeters,
            studentCount: s.studentCount,
            isTerminal: s.isTerminal || false,
            lat: s.lat,
            lng: s.lng
          }))
        };
        
        await addRouteToBackend(backendRoute);
        setRoutes((prev) => [route, ...prev]);
        showToast("Route and stops added successfully!");
      }
    } catch (err) {
      console.error(err);
      showToast("Error saving route or stop.");
    }
  };

  return { routes, handleSaveRoute };
};