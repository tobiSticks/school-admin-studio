import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useActiveSchool } from '@/contexts/ActiveSchoolContext';
import { toast } from 'sonner';
import type { Alumni, ClassSet, AlumniEvent, EventAttendee, Donation, Pledge, Announcement } from '@/types/alumni';

export function useAlumniDB() {
  const { activeSchool } = useActiveSchool();
  const schoolId = activeSchool?.school_id;

  const [alumni, setAlumni] = useState<Alumni[]>([]);
  const [classSets, setClassSets] = useState<ClassSet[]>([]);
  const [events, setEvents] = useState<AlumniEvent[]>([]);
  const [donations, setDonations] = useState<Donation[]>([]);
  const [pledges, setPledges] = useState<Pledge[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    if (!schoolId) { setIsLoading(false); return; }
    setIsLoading(true);
    try {
      const [aRes, csRes, eRes, dRes, pRes, anRes] = await Promise.all([
        supabase.from('alumni_members').select('*').eq('school_id', schoolId).order('name'),
        supabase.from('alumni_class_sets').select('*').eq('school_id', schoolId).order('year', { ascending: false }),
        supabase.from('alumni_events').select('*').eq('school_id', schoolId).order('date', { ascending: false }),
        supabase.from('alumni_donations').select('*').eq('school_id', schoolId).order('created_at', { ascending: false }),
        supabase.from('alumni_pledges').select('*').eq('school_id', schoolId).order('date', { ascending: false }),
        supabase.from('alumni_announcements').select('*').eq('school_id', schoolId).order('date', { ascending: false }),
      ]);
      if (aRes.data) setAlumni(aRes.data as Alumni[]);
      if (csRes.data) setClassSets(csRes.data as ClassSet[]);
      if (eRes.data) setEvents(eRes.data as AlumniEvent[]);
      if (dRes.data) setDonations(dRes.data as Donation[]);
      if (pRes.data) setPledges(pRes.data as Pledge[]);
      if (anRes.data) setAnnouncements(anRes.data as Announcement[]);
    } catch (err) {
      console.error('Failed to fetch alumni data', err);
    } finally {
      setIsLoading(false);
    }
  }, [schoolId]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // Alumni CRUD
  const addAlumni = async (data: Omit<Alumni, 'id' | 'created_at' | 'updated_at'>) => {
    const { data: res, error } = await supabase.from('alumni_members').insert({ ...data, school_id: schoolId! }).select().single();
    if (error) { toast.error('Failed to add alumni'); return null; }
    setAlumni(prev => [...prev, res as Alumni]);
    toast.success('Alumni added successfully');
    return res;
  };

  const updateAlumni = async (id: string, data: Partial<Alumni>) => {
    const { error } = await supabase.from('alumni_members').update(data).eq('id', id);
    if (error) { toast.error('Failed to update alumni'); return; }
    setAlumni(prev => prev.map(a => a.id === id ? { ...a, ...data } : a));
    toast.success('Alumni updated');
  };

  const deleteAlumni = async (id: string) => {
    const { error } = await supabase.from('alumni_members').delete().eq('id', id);
    if (error) { toast.error('Failed to delete alumni'); return; }
    setAlumni(prev => prev.filter(a => a.id !== id));
    toast.success('Alumni deleted');
  };

  // Class Sets CRUD
  const addClassSet = async (data: Omit<ClassSet, 'id' | 'created_at' | 'updated_at'>) => {
    const { data: res, error } = await supabase.from('alumni_class_sets').insert({ ...data, school_id: schoolId! }).select().single();
    if (error) { toast.error('Failed to create class set'); return null; }
    setClassSets(prev => [...prev, res as ClassSet]);
    toast.success('Class set created');
    return res;
  };

  const updateClassSet = async (id: string, data: Partial<ClassSet>) => {
    const { error } = await supabase.from('alumni_class_sets').update(data).eq('id', id);
    if (error) { toast.error('Failed to update class set'); return; }
    setClassSets(prev => prev.map(cs => cs.id === id ? { ...cs, ...data } : cs));
    toast.success('Class set updated');
  };

  const deleteClassSet = async (id: string) => {
    const { error } = await supabase.from('alumni_class_sets').delete().eq('id', id);
    if (error) { toast.error('Failed to delete class set'); return; }
    setClassSets(prev => prev.filter(cs => cs.id !== id));
    toast.success('Class set deleted');
  };

  // Events CRUD
  const addEvent = async (data: Omit<AlumniEvent, 'id' | 'created_at' | 'updated_at'>) => {
    const { data: res, error } = await supabase.from('alumni_events').insert({ ...data, school_id: schoolId! }).select().single();
    if (error) { toast.error('Failed to create event'); return null; }
    setEvents(prev => [res as AlumniEvent, ...prev]);
    toast.success('Event created');
    return res;
  };

  const updateEvent = async (id: string, data: Partial<AlumniEvent>) => {
    const { error } = await supabase.from('alumni_events').update(data).eq('id', id);
    if (error) { toast.error('Failed to update event'); return; }
    setEvents(prev => prev.map(e => e.id === id ? { ...e, ...data } : e));
    toast.success('Event updated');
  };

  const deleteEvent = async (id: string) => {
    const { error } = await supabase.from('alumni_events').delete().eq('id', id);
    if (error) { toast.error('Failed to delete event'); return; }
    setEvents(prev => prev.filter(e => e.id !== id));
    toast.success('Event deleted');
  };

  // Donations CRUD
  const addDonation = async (data: Omit<Donation, 'id' | 'created_at' | 'updated_at'>) => {
    const { data: res, error } = await supabase.from('alumni_donations').insert({ ...data, school_id: schoolId! }).select().single();
    if (error) { toast.error('Failed to create donation project'); return null; }
    setDonations(prev => [res as Donation, ...prev]);
    toast.success('Donation project created');
    return res;
  };

  const updateDonation = async (id: string, data: Partial<Donation>) => {
    const { error } = await supabase.from('alumni_donations').update(data).eq('id', id);
    if (error) { toast.error('Failed to update donation'); return; }
    setDonations(prev => prev.map(d => d.id === id ? { ...d, ...data } : d));
  };

  // Pledges
  const addPledge = async (data: Omit<Pledge, 'id' | 'created_at'>) => {
    const { data: res, error } = await supabase.from('alumni_pledges').insert({ ...data, school_id: schoolId! }).select().single();
    if (error) { toast.error('Failed to record pledge'); return null; }
    setPledges(prev => [res as Pledge, ...prev]);
    // Update donation current_amount
    const donation = donations.find(d => d.id === data.donation_id);
    if (donation) {
      const newAmount = donation.current_amount + data.amount;
      await updateDonation(data.donation_id, { current_amount: newAmount });
    }
    toast.success('Pledge recorded');
    return res;
  };

  // Announcements CRUD
  const addAnnouncement = async (data: Omit<Announcement, 'id' | 'created_at'>) => {
    const { data: res, error } = await supabase.from('alumni_announcements').insert({ ...data, school_id: schoolId! }).select().single();
    if (error) { toast.error('Failed to create announcement'); return null; }
    setAnnouncements(prev => [res as Announcement, ...prev]);
    toast.success('Announcement published');
    return res;
  };

  const deleteAnnouncement = async (id: string) => {
    const { error } = await supabase.from('alumni_announcements').delete().eq('id', id);
    if (error) { toast.error('Failed to delete announcement'); return; }
    setAnnouncements(prev => prev.filter(a => a.id !== id));
    toast.success('Announcement deleted');
  };

  // Stats
  const stats = {
    totalAlumni: alumni.length,
    activeAlumni: alumni.filter(a => a.status === 'active').length,
    totalClassSets: classSets.length,
    upcomingEvents: events.filter(e => new Date(e.date) > new Date()).length,
    totalDonations: donations.reduce((s, d) => s + (d.current_amount || 0), 0),
    activeDonations: donations.filter(d => d.status === 'active').length,
    totalPledges: pledges.length,
    totalAnnouncements: announcements.length,
  };

  // Graduation year distribution
  const graduationDistribution = alumni.reduce<Record<number, number>>((acc, a) => {
    acc[a.year_of_graduation] = (acc[a.year_of_graduation] || 0) + 1;
    return acc;
  }, {});

  return {
    alumni, classSets, events, donations, pledges, announcements,
    isLoading, schoolId,
    addAlumni, updateAlumni, deleteAlumni,
    addClassSet, updateClassSet, deleteClassSet,
    addEvent, updateEvent, deleteEvent,
    addDonation, updateDonation,
    addPledge,
    addAnnouncement, deleteAnnouncement,
    stats, graduationDistribution,
    refetch: fetchAll,
  };
}
