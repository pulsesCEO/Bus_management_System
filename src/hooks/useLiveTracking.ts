// src/hooks/useLiveTracking.ts
import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { LiveBus } from '../types';

const SOCKET_URL = 'http://localhost:5000';

export const useLiveTracking = (initialBuses: LiveBus[] = []) => {
  const [buses, setBuses] = useState<LiveBus[]>(initialBuses);

  useEffect(() => {
    const socket = io(SOCKET_URL);

    socket.on('bus-location-update', (data) => {
      setBuses((prev) => {
        // Check if the bus already exists in the list
        const existingIndex = prev.findIndex(
          (b) => b.regNo === data.busId || b.code === data.busId
        );

        if (existingIndex !== -1) {
          // Update the existing bus with new coordinates
          const newBuses = [...prev];
          newBuses[existingIndex] = {
            ...newBuses[existingIndex],
            speedKmh: data.speed,
            status: data.status,
            lat: data.lat, // <-- Map to 'lat'
            lng: data.lng, // <-- Map to 'lng'
          };
          return newBuses;
        } else {
          // If it's a new bus (like the Simulator), add it to the list
          return [
            ...prev,
            {
              id: data.busId,
              code: data.busId,
              regNo: data.busId,
              routeName: 'Live Route',
              driverName: 'Live Driver',
              occupancy: 0,
              capacity: 40,
              speedKmh: data.speed,
              status: data.status,
              scheduledTime: '--:--',
              actualTime: '--:--',
              nextStop: 'In Transit',
              etaMinutes: 0,
              heading: 'North',
              lat: data.lat, // <-- Map to 'lat'
              lng: data.lng, // <-- Map to 'lng'
            } as LiveBus,
          ];
        }
      });
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return buses;
};