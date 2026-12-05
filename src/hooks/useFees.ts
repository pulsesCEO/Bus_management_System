import { useState, useEffect } from 'react';
import { getFeesFromBackend, updateFeeInBackend, addFeeToBackend } from '../data/busApi'; 


export const useFees = (showToast: (msg: string) => void) => {
  const [fees, setFees] = useState<any[]>([]);

  useEffect(() => {
    getFeesFromBackend()
      .then((data) => setFees(data))
      .catch((err) => console.error("Failed to fetch fees:", err));
  }, []);

  const handleAddFee = async (newFee: any) => {
    try {
      const savedFee = await addFeeToBackend(newFee);
      setFees((prev) => [savedFee, ...prev]);
      showToast("Fee record created successfully!");
    } catch (err) {
      console.error(err);
      showToast("Error creating fee record.");
    }
  };

  const handleMarkPaid = async (id: string) => {
    try {
      const updatedFee = await updateFeeInBackend(id, 'Paid');
      setFees((prev) => prev.map((f) => f.id === id ? updatedFee : f));
      showToast('Payment recorded and receipt emailed to guardian.');
    } catch (err) {
      console.error(err);
      showToast("Error updating payment status.");
    }
  };

  return { fees, handleAddFee, handleMarkPaid };
};