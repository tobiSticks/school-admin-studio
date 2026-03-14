import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useActiveSchool } from '@/contexts/ActiveSchoolContext';
import { toast } from 'sonner';

export interface CCTVCamera {
  id: string;
  school_id: string;
  camera_name: string;
  location: string;
  group_name: string;
  is_online: boolean;
  is_ptz: boolean;
  stream_url: string | null;
  stream_type: string;
  status: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface CCTVAlert {
  id: string;
  school_id: string;
  camera_id: string | null;
  alert_type: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface CCTVRecording {
  id: string;
  school_id: string;
  camera_id: string | null;
  title: string;
  recording_url: string;
  start_time: string | null;
  end_time: string | null;
  file_size_mb: number | null;
  created_at: string;
}

export function useCCTVDB() {
  const { activeSchool } = useActiveSchool();
  const schoolId = activeSchool?.school_id;

  const [cameras, setCameras] = useState<CCTVCamera[]>([]);
  const [alerts, setAlerts] = useState<CCTVAlert[]>([]);
  const [recordings, setRecordings] = useState<CCTVRecording[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchCameras = useCallback(async () => {
    if (!schoolId) return;
    const { data, error } = await supabase
      .from('cctv_cameras')
      .select('*')
      .eq('school_id', schoolId)
      .order('sort_order', { ascending: true });
    if (error) {
      console.error('Error fetching cameras:', error);
    } else {
      setCameras((data as CCTVCamera[]) || []);
    }
  }, [schoolId]);

  const fetchAlerts = useCallback(async () => {
    if (!schoolId) return;
    const { data, error } = await supabase
      .from('cctv_alerts')
      .select('*')
      .eq('school_id', schoolId)
      .order('created_at', { ascending: false })
      .limit(100);
    if (error) {
      console.error('Error fetching alerts:', error);
    } else {
      setAlerts((data as CCTVAlert[]) || []);
    }
  }, [schoolId]);

  const fetchRecordings = useCallback(async () => {
    if (!schoolId) return;
    const { data, error } = await supabase
      .from('cctv_recordings')
      .select('*')
      .eq('school_id', schoolId)
      .order('created_at', { ascending: false });
    if (error) {
      console.error('Error fetching recordings:', error);
    } else {
      setRecordings((data as CCTVRecording[]) || []);
    }
  }, [schoolId]);

  // Initial fetch
  useEffect(() => {
    if (!schoolId) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    Promise.all([fetchCameras(), fetchAlerts(), fetchRecordings()]).finally(() =>
      setIsLoading(false)
    );
  }, [schoolId, fetchCameras, fetchAlerts, fetchRecordings]);

  // Realtime alerts
  useEffect(() => {
    if (!schoolId) return;
    const channel = supabase
      .channel('cctv-alerts-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'cctv_alerts', filter: `school_id=eq.${schoolId}` },
        () => {
          fetchAlerts();
        }
      )
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [schoolId, fetchAlerts]);

  // Camera CRUD
  const addCamera = async (camera: Partial<CCTVCamera>) => {
    if (!schoolId) return;
    const { error } = await supabase.from('cctv_cameras').insert({ ...camera, school_id: schoolId });
    if (error) { toast.error('Failed to add camera'); return; }
    toast.success('Camera added');
    fetchCameras();
  };

  const updateCamera = async (id: string, updates: Partial<CCTVCamera>) => {
    const { error } = await supabase.from('cctv_cameras').update(updates).eq('id', id);
    if (error) { toast.error('Failed to update camera'); return; }
    toast.success('Camera updated');
    fetchCameras();
  };

  const deleteCamera = async (id: string) => {
    const { error } = await supabase.from('cctv_cameras').delete().eq('id', id);
    if (error) { toast.error('Failed to delete camera'); return; }
    toast.success('Camera deleted');
    fetchCameras();
  };

  // Alert actions
  const markAlertRead = async (id: string) => {
    await supabase.from('cctv_alerts').update({ is_read: true }).eq('id', id);
    fetchAlerts();
  };

  const dismissAlert = async (id: string) => {
    await supabase.from('cctv_alerts').delete().eq('id', id);
    fetchAlerts();
  };

  // Recording CRUD
  const addRecording = async (recording: Partial<CCTVRecording>) => {
    if (!schoolId) return;
    const { error } = await supabase.from('cctv_recordings').insert({ ...recording, school_id: schoolId });
    if (error) { toast.error('Failed to add recording'); return; }
    toast.success('Recording added');
    fetchRecordings();
  };

  const deleteRecording = async (id: string) => {
    await supabase.from('cctv_recordings').delete().eq('id', id);
    toast.success('Recording deleted');
    fetchRecordings();
  };

  // Computed stats
  const stats = {
    total: cameras.length,
    online: cameras.filter(c => c.is_online).length,
    offline: cameras.filter(c => !c.is_online).length,
    unreadAlerts: alerts.filter(a => !a.is_read).length,
    groups: [...new Set(cameras.map(c => c.group_name))],
  };

  return {
    cameras, alerts, recordings, isLoading, stats,
    addCamera, updateCamera, deleteCamera,
    markAlertRead, dismissAlert,
    addRecording, deleteRecording,
    refetch: () => Promise.all([fetchCameras(), fetchAlerts(), fetchRecordings()]),
  };
}
