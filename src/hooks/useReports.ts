import { useState, useEffect } from 'react';
import { getReportsSummary } from '../data/busApi';

export const useReports = (showToast: (msg: string) => void) => {
  const [summary, setSummary] = useState<any>(null);

  useEffect(() => {
    getReportsSummary()
      .then((data) => setSummary(data))
      .catch((err) => {
        console.error("Failed to fetch reports:", err);
        showToast("Error loading reports.");
      });
  }, []);

  return { summary };
};