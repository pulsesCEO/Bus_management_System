import { useState, useEffect } from 'react';
import { 
  getDriversFromBackend, 
  addDriverToBackend, 
  updateDriverInBackend, 
  deleteDriverInBackend 
} from '../data/busApi';

export const useDrivers = (showToast: (msg: string) => void) => {
  const [drivers, setDrivers] = useState<any[]>([]);

  useEffect(() => {
    getDriversFromBackend()
      .then((data) => setDrivers(data))
      .catch((err) => console.error("Failed to fetch drivers:", err));
  }, []);

  const handleSaveDriver = async (driver: any) => {
    try {
      const exists = drivers.some((d) => d.id === driver.id);
      if (exists) {
        await updateDriverInBackend(driver.id, driver);
      } else {
        await addDriverToBackend(driver);
      }
      setDrivers((prev) => {
        return exists
          ? prev.map((d) => (d.id === driver.id ? driver : d))
          : [driver, ...prev];
      });
      showToast(exists ? "Driver updated!" : "Driver added!");
    } catch (err) {
      console.error(err);
      showToast("Error saving driver.");
    }
  };

  const handleDeleteDriver = async (id: string) => {
    try {
      await deleteDriverInBackend(id);
      setDrivers((prev) => prev.filter((d) => d.id !== id));
      showToast("Driver removed.");
    } catch (err) {
      console.error(err);
      showToast("Error deleting driver.");
    }
  };

  return { drivers, handleSaveDriver, handleDeleteDriver };
};