import { useState, useEffect } from 'react';
import { getTripsFromBackend, addTripToBackend } from '../data/busApi';

export const useTrips = (showToast: (msg: string) => void) => {
  const [trips, setTrips] = useState<any[]>([]);

  useEffect(() => {
    getTripsFromBackend()
      .then((data) => setTrips(data))
      .catch((err) => console.error("Failed to fetch trips:", err));
  }, []);

  const handleSaveTrip = async (trip: any) => {
    try {
      const exists = trips.some((t) => t.id === trip.id);
      if (exists) {
        showToast("Updating trips is not implemented yet.");
      } else {
        await addTripToBackend(trip);
        setTrips((prev) => [trip, ...prev]);
        showToast("Trip created successfully!");
      }
    } catch (err) {
      console.error(err);
      showToast("Error saving trip.");
    }
  };

  return { trips, handleSaveTrip };
};