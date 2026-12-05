import { useState, useEffect } from 'react';
import { 
  getVehiclesFromBackend, 
  addVehicleToBackend, 
  updateVehicleInBackend, 
  deleteVehicleInBackend 
} from '../data/busApi';
import { VehicleRecord } from '../types';
import { INITIAL_VEHICLES } from '../data/mockData';

export const useVehicles = (showToast: (msg: string) => void) => {
  const [vehicles, setVehicles] = useState<VehicleRecord[]>(INITIAL_VEHICLES);

  // Fetch vehicles on load
  useEffect(() => {
    getVehiclesFromBackend()
      .then((data) => setVehicles(data))
      .catch((err) => {
        console.error("Backend not connected, using mock data:", err);
      });
  }, []);

  // Add or Update
  const handleSaveVehicle = async (veh: VehicleRecord) => {
    try {
      const exists = vehicles.some((v) => v.id === veh.id);
      
      if (exists) {
        await updateVehicleInBackend(veh.id, veh);
      } else {
        await addVehicleToBackend(veh);
      }

      setVehicles((prev) => {
        return exists
          ? prev.map((v) => (v.id === veh.id ? veh : v))
          : [veh, ...prev];
      });
      
      showToast(exists ? "Vehicle updated in database!" : "Vehicle added to database!");
    } catch (err) {
      console.error(err);
      showToast("Error saving vehicle. Check backend.");
    }
  };

  // Toggle Maintenance
  const handleToggleMaintenance = async (id: string) => {
    try {
      const vehicle = vehicles.find((v) => v.id === id);
      if (!vehicle) return;

      const updatedVehicle: VehicleRecord = {
        ...vehicle,
        status: vehicle.status === 'Active' ? 'In Maintenance' : 'Active',
      };

      await updateVehicleInBackend(id, updatedVehicle);
      
      setVehicles((prev) =>
        prev.map((v) => (v.id === id ? updatedVehicle : v))
      );
      showToast(`Toggled workshop status for ${vehicle.regNo}`);
    } catch (err) {
      console.error(err);
      showToast("Error updating status.");
    }
  };

  // Delete
  const handleDeleteVehicle = async (id: string) => {
    try {
      await deleteVehicleInBackend(id);
      setVehicles((prev) => prev.filter((v) => v.id !== id));
      showToast("Vehicle removed from database.");
    } catch (err) {
      console.error(err);
      showToast("Error deleting vehicle.");
    }
  };

  // Return everything App.tsx needs
  return {
    vehicles,
    handleSaveVehicle,
    handleToggleMaintenance,
    handleDeleteVehicle
  };
};