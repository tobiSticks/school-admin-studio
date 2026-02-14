import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useSettings } from '@/modules/settings/contexts/SettingsContext';

export interface LogoVersion {
  id: string;
  school_id: string | null;
  file_url: string;
  file_name: string;
  file_size: number;
  mime_type: string;
  width: number | null;
  height: number | null;
  is_active: boolean;
  is_favicon: boolean;
  is_print_logo: boolean;
  uploaded_by: string;
  notes: string | null;
  created_at: string;
}

export interface AuditLog {
  id: string;
  school_id: string | null;
  action: string;
  details: Record<string, unknown> | null;
  performed_by: string;
  performed_at: string;
}

// Helper to work with tables not yet in generated types
const db = () => supabase as any;

export function useLogoManager() {
  const [versions, setVersions] = useState<LogoVersion[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const { toast } = useToast();
  const { updateSettings } = useSettings();

  const fetchVersions = useCallback(async () => {
    setIsLoading(true);
    const { data, error } = await db()
      .from('logo_versions')
      .select('*')
      .order('created_at', { ascending: false });
    if (!error) setVersions((data as LogoVersion[]) || []);
    setIsLoading(false);
  }, []);

  const fetchAuditLogs = useCallback(async () => {
    const { data, error } = await db()
      .from('logo_audit_logs')
      .select('*')
      .order('performed_at', { ascending: false })
      .limit(50);
    if (!error) setAuditLogs((data as AuditLog[]) || []);
  }, []);

  const logAudit = useCallback(async (action: string, details: Record<string, unknown>, userId: string) => {
    await db().from('logo_audit_logs').insert({
      action,
      details,
      performed_by: userId,
    });
  }, []);

  const uploadLogo = useCallback(async (
    file: File,
    options: { isFavicon?: boolean; isPrintLogo?: boolean; notes?: string } = {}
  ) => {
    setIsUploading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const validTypes = ['image/png', 'image/jpeg', 'image/svg+xml', 'image/webp'];
      if (!validTypes.includes(file.type)) throw new Error('Invalid file type. Accepted: PNG, JPG, SVG, WebP');
      if (file.size > 5 * 1024 * 1024) throw new Error('File too large. Maximum 5MB allowed.');

      const dimensions = await getImageDimensions(file);
      const ext = file.name.split('.').pop();
      const fileName = `logo_${Date.now()}.${ext}`;
      const filePath = `logos/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('school-logos')
        .upload(filePath, file, { cacheControl: '3600', upsert: false });
      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage.from('school-logos').getPublicUrl(filePath);

      const { error: insertError } = await db().from('logo_versions').insert({
        file_url: urlData.publicUrl,
        file_name: file.name,
        file_size: file.size,
        mime_type: file.type,
        width: dimensions.width,
        height: dimensions.height,
        is_favicon: options.isFavicon || false,
        is_print_logo: options.isPrintLogo || false,
        uploaded_by: user.id,
        notes: options.notes || null,
      });
      if (insertError) throw insertError;

      await logAudit('UPLOAD', { file_name: file.name, file_size: file.size, mime_type: file.type }, user.id);

      toast({ title: 'Logo uploaded', description: 'Logo has been uploaded successfully.' });
      await fetchVersions();
      await fetchAuditLogs();
      return urlData.publicUrl;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Upload failed';
      toast({ title: 'Upload failed', description: message, variant: 'destructive' });
      return null;
    } finally {
      setIsUploading(false);
    }
  }, [toast, fetchVersions, fetchAuditLogs, logAudit]);

  const setActiveLogo = useCallback(async (versionId: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      await db().from('logo_versions').update({ is_active: false }).eq('is_active', true);
      await db().from('logo_versions').update({ is_active: true }).eq('id', versionId);

      const version = versions.find(v => v.id === versionId);
      if (version) {
        updateSettings('school', { schoolLogo: version.file_url });
        if (version.is_favicon) updateFavicon(version.file_url);
      }

      await logAudit('SET_ACTIVE', { version_id: versionId, file_name: version?.file_name }, user.id);
      toast({ title: 'Logo activated', description: 'This logo is now displayed across the system.' });
      await fetchVersions();
      await fetchAuditLogs();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to set active logo';
      toast({ title: 'Error', description: message, variant: 'destructive' });
    }
  }, [versions, toast, fetchVersions, fetchAuditLogs, updateSettings, logAudit]);

  const deleteVersion = useCallback(async (versionId: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const version = versions.find(v => v.id === versionId);
      if (version?.is_active) {
        toast({ title: 'Cannot delete', description: 'Cannot delete the active logo.', variant: 'destructive' });
        return;
      }

      await db().from('logo_versions').delete().eq('id', versionId);
      await logAudit('DELETE', { version_id: versionId, file_name: version?.file_name }, user.id);
      toast({ title: 'Logo deleted', description: 'Logo version has been removed.' });
      await fetchVersions();
      await fetchAuditLogs();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Delete failed';
      toast({ title: 'Error', description: message, variant: 'destructive' });
    }
  }, [versions, toast, fetchVersions, fetchAuditLogs, logAudit]);

  const toggleFavicon = useCallback(async (versionId: string, value: boolean) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      if (value) await db().from('logo_versions').update({ is_favicon: false }).eq('is_favicon', true);
      await db().from('logo_versions').update({ is_favicon: value }).eq('id', versionId);

      const version = versions.find(v => v.id === versionId);
      if (value && version) updateFavicon(version.file_url);

      await logAudit(value ? 'SET_FAVICON' : 'UNSET_FAVICON', { version_id: versionId }, user.id);
      toast({ title: value ? 'Favicon set' : 'Favicon removed' });
      await fetchVersions();
      await fetchAuditLogs();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error';
      toast({ title: 'Error', description: message, variant: 'destructive' });
    }
  }, [versions, toast, fetchVersions, fetchAuditLogs, logAudit]);

  const togglePrintLogo = useCallback(async (versionId: string, value: boolean) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      if (value) await db().from('logo_versions').update({ is_print_logo: false }).eq('is_print_logo', true);
      await db().from('logo_versions').update({ is_print_logo: value }).eq('id', versionId);

      await logAudit(value ? 'SET_PRINT_LOGO' : 'UNSET_PRINT_LOGO', { version_id: versionId }, user.id);
      toast({ title: value ? 'Print logo set' : 'Print logo removed' });
      await fetchVersions();
      await fetchAuditLogs();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Error';
      toast({ title: 'Error', description: message, variant: 'destructive' });
    }
  }, [toast, fetchVersions, fetchAuditLogs, logAudit]);

  return {
    versions, auditLogs, isLoading, isUploading,
    fetchVersions, fetchAuditLogs, uploadLogo,
    setActiveLogo, deleteVersion, toggleFavicon, togglePrintLogo,
  };
}

function getImageDimensions(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    if (file.type === 'image/svg+xml') { resolve({ width: 0, height: 0 }); return; }
    const img = new Image();
    img.onload = () => { resolve({ width: img.naturalWidth, height: img.naturalHeight }); URL.revokeObjectURL(img.src); };
    img.onerror = () => resolve({ width: 0, height: 0 });
    img.src = URL.createObjectURL(file);
  });
}

function updateFavicon(url: string) {
  let link = document.querySelector("link[rel~='icon']") as HTMLLinkElement | null;
  if (!link) { link = document.createElement('link'); link.rel = 'icon'; document.head.appendChild(link); }
  link.href = url;
}
