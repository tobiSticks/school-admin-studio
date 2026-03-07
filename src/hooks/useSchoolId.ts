import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export function useSchoolId(): string | undefined {
  const [schoolId, setSchoolId] = useState<string | undefined>();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || cancelled) return;
      const { data } = await supabase.rpc("get_user_school_id", { _user_id: user.id });
      if (!cancelled && data) setSchoolId(data as string);
    })();
    return () => { cancelled = true; };
  }, []);

  return schoolId;
}
