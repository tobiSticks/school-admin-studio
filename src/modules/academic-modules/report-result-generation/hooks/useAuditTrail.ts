import { useState, useEffect } from "react";
import { AuditRecord } from "@/components/AuditHistory";

export const useAuditTrail = (studentId: string) => {
  const [history, setHistory] = useState<AuditRecord[]>([]);

  useEffect(() => {
    // Load history from localStorage
    const storedHistory = localStorage.getItem(`audit_${studentId}`);
    if (storedHistory) {
      const parsed = JSON.parse(storedHistory);
      // Convert timestamp strings back to Date objects
      const historyWithDates = parsed.map((record: any) => ({
        ...record,
        timestamp: new Date(record.timestamp),
      }));
      setHistory(historyWithDates);
    }
  }, [studentId]);

  const saveToHistory = (
    data: {
      subjects: Array<{ name: string; grade: string; weightage: string }>;
      attendance: string;
      teacherComments: string;
    },
    staffName: string = "Admin User"
  ) => {
    const newRecord: AuditRecord = {
      id: `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
      staffName,
      action: "Updated student results",
      data,
    };

    const updatedHistory = [newRecord, ...history];
    setHistory(updatedHistory);
    
    // Save to localStorage
    localStorage.setItem(`audit_${studentId}`, JSON.stringify(updatedHistory));
  };

  const restoreFromHistory = (record: AuditRecord) => {
    return record.data;
  };

  return {
    history,
    saveToHistory,
    restoreFromHistory,
  };
};
