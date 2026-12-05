import { useState, useEffect } from 'react';
import { getAttendanceFromBackend, saveAttendanceToBackend } from '../data/busApi';

export const useAttendance = (showToast: (msg: string) => void) => {
  const [attendanceLogs, setAttendanceLogs] = useState<any[]>([]);

  useEffect(() => {
    getAttendanceFromBackend()
      .then((data) => setAttendanceLogs(data))
      .catch((err) => console.error("Failed to fetch attendance:", err));
  }, []);

  
   const handleMarkAttendance = async (studentId: string, studentName: string, status: string) => {
    try {
      const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
      const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      
      const log = {
        id: `att-${Date.now()}`,
        studentId,
        studentName,
        status,
        scanTime: time,
        date: today
      };

      // 1. Wait for the backend to save it and return the fully updated record
      const savedLog = await saveAttendanceToBackend(log);
      
      // 2. Update local state using the backend's response (which has the specific time columns!)
      setAttendanceLogs((prev) => {
        const exists = prev.find((a) => a.studentId === studentId && a.date === today);
        return exists 
          ? prev.map(a => a.studentId === studentId && a.date === today ? savedLog : a)
          : [savedLog, ...prev];
      });
      
      showToast(`${studentName} marked ${status}.`);
    } catch (err) {
      console.error(err);
      showToast("Error saving attendance.");
    }
  };

  return { attendanceLogs, handleMarkAttendance };
};