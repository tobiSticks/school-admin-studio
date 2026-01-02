/**
 * Hook for managing schools data with Lovable Cloud
 */

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useSuperAdminAuth } from '../contexts/SuperAdminAuthContext';

export interface SchoolData {
  id: string;
  name: string;
  slug: string;
  domain: string | null;
  logo_url: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  subscription_status: 'trial' | 'active' | 'suspended' | 'cancelled';
  subscription_plan: string | null;
  max_students: number | null;
  max_staff: number | null;
  settings: unknown;
  created_at: string;
  updated_at: string;
}

export interface CreateSchoolInput {
  name: string;
  slug: string;
  domain?: string;
  address?: string;
  phone?: string;
  email?: string;
  subscription_plan?: string;
  max_students?: number;
  max_staff?: number;
}

export function useSchools() {
  const { isSuperAdmin } = useSuperAdminAuth();
  const [schools, setSchools] = useState<SchoolData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSchools = useCallback(async () => {
    if (!isSuperAdmin) {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('schools')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching schools:', error);
        setError(error.message);
      } else {
        // Type assertion for the data
        setSchools((data || []) as SchoolData[]);
      }
    } catch (err) {
      console.error('Unexpected error fetching schools:', err);
      setError('Failed to fetch schools');
    } finally {
      setIsLoading(false);
    }
  }, [isSuperAdmin]);

  useEffect(() => {
    fetchSchools();
  }, [fetchSchools]);

  const createSchool = async (input: CreateSchoolInput): Promise<{ success: boolean; error?: string; school?: SchoolData }> => {
    try {
      const { data, error } = await supabase
        .from('schools')
        .insert([{
          name: input.name,
          slug: input.slug,
          domain: input.domain || null,
          address: input.address || null,
          phone: input.phone || null,
          email: input.email || null,
          subscription_plan: input.subscription_plan || 'basic',
          max_students: input.max_students || 100,
          max_staff: input.max_staff || 20,
        }])
        .select()
        .single();

      if (error) {
        console.error('Error creating school:', error);
        return { success: false, error: error.message };
      }

      // Refresh the list
      await fetchSchools();
      
      return { success: true, school: data as SchoolData };
    } catch (err) {
      console.error('Unexpected error creating school:', err);
      return { success: false, error: 'Failed to create school' };
    }
  };

  const updateSchool = async (id: string, updates: Partial<CreateSchoolInput>): Promise<{ success: boolean; error?: string }> => {
    try {
      const { error } = await supabase
        .from('schools')
        .update(updates)
        .eq('id', id);

      if (error) {
        console.error('Error updating school:', error);
        return { success: false, error: error.message };
      }

      await fetchSchools();
      return { success: true };
    } catch (err) {
      console.error('Unexpected error updating school:', err);
      return { success: false, error: 'Failed to update school' };
    }
  };

  const updateSchoolStatus = async (id: string, status: 'trial' | 'active' | 'suspended' | 'cancelled'): Promise<{ success: boolean; error?: string }> => {
    try {
      const { error } = await supabase
        .from('schools')
        .update({ subscription_status: status })
        .eq('id', id);

      if (error) {
        console.error('Error updating school status:', error);
        return { success: false, error: error.message };
      }

      await fetchSchools();
      return { success: true };
    } catch (err) {
      console.error('Unexpected error updating school status:', err);
      return { success: false, error: 'Failed to update school status' };
    }
  };

  const deleteSchool = async (id: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const { error } = await supabase
        .from('schools')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Error deleting school:', error);
        return { success: false, error: error.message };
      }

      await fetchSchools();
      return { success: true };
    } catch (err) {
      console.error('Unexpected error deleting school:', err);
      return { success: false, error: 'Failed to delete school' };
    }
  };

  return {
    schools,
    isLoading,
    error,
    fetchSchools,
    createSchool,
    updateSchool,
    updateSchoolStatus,
    deleteSchool,
  };
}
