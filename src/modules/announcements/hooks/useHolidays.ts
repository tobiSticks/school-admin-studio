import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface Holiday {
  id: string;
  name: string;
  date: string;
  end_date: string | null;
  type: string;
  description: string | null;
  is_active: boolean;
}

export function useHolidays() {
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHolidays = async () => {
      const today = new Date().toISOString().split("T")[0];
      const { data, error } = await supabase
        .from("holidays")
        .select("id, name, date, end_date, type, description, is_active")
        .eq("is_active", true)
        .gte("date", today)
        .order("date", { ascending: true })
        .limit(20);

      if (!error && data) {
        setHolidays(data);
      }
      setLoading(false);
    };

    fetchHolidays();
  }, []);

  // Get holidays within the next N days
  const getUpcomingHolidays = (days: number = 30) => {
    const now = new Date();
    const cutoff = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
    return holidays.filter((h) => {
      const d = new Date(h.date);
      return d >= now && d <= cutoff;
    });
  };

  return { holidays, loading, getUpcomingHolidays };
}
