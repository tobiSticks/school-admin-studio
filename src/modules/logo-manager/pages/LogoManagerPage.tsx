import { useEffect } from 'react';
import { Image, Shield, History } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useLogoManager } from '../hooks/useLogoManager';
import { LogoUploadZone } from '../components/LogoUploadZone';
import { LogoVersionHistory } from '../components/LogoVersionHistory';
import { LogoAuditLog } from '../components/LogoAuditLog';
import { ActiveLogoDisplay } from '../components/ActiveLogoDisplay';

const LogoManagerPage = () => {
  const {
    versions,
    auditLogs,
    isLoading,
    isUploading,
    fetchVersions,
    fetchAuditLogs,
    uploadLogo,
    setActiveLogo,
    deleteVersion,
    toggleFavicon,
    togglePrintLogo,
  } = useLogoManager();

  useEffect(() => {
    fetchVersions();
    fetchAuditLogs();
  }, [fetchVersions, fetchAuditLogs]);

  const activeLogo = versions.find((v) => v.is_active);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="relative">
        <div className="absolute inset-0 -z-10 rounded-2xl bg-gradient-to-r from-primary/5 via-accent/5 to-transparent blur-2xl" />
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent shadow-lg">
                <Image className="h-5 w-5 text-primary-foreground" />
              </div>
              School Logo Manager
            </h1>
            <p className="text-muted-foreground mt-1 text-sm">
              Upload, manage, and control your school's logo across the entire system
            </p>
          </div>
        </div>
      </div>

      {/* Active Logo Display */}
      <ActiveLogoDisplay activeLogo={activeLogo} />

      {/* Tabs */}
      <Tabs defaultValue="upload" className="space-y-5">
        <TabsList className="h-11 p-1 bg-muted/50 backdrop-blur-sm">
          <TabsTrigger value="upload" className="gap-2 data-[state=active]:shadow-sm">
            <Image className="h-4 w-4" />
            <span className="hidden sm:inline">Upload</span>
          </TabsTrigger>
          <TabsTrigger value="history" className="gap-2 data-[state=active]:shadow-sm">
            <History className="h-4 w-4" />
            <span className="hidden sm:inline">Versions</span>
          </TabsTrigger>
          <TabsTrigger value="audit" className="gap-2 data-[state=active]:shadow-sm">
            <Shield className="h-4 w-4" />
            <span className="hidden sm:inline">Audit Log</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="upload" className="mt-0">
          <LogoUploadZone onUpload={uploadLogo} isUploading={isUploading} />
        </TabsContent>

        <TabsContent value="history" className="mt-0">
          <LogoVersionHistory
            versions={versions}
            isLoading={isLoading}
            onSetActive={setActiveLogo}
            onDelete={deleteVersion}
            onToggleFavicon={toggleFavicon}
            onTogglePrintLogo={togglePrintLogo}
          />
        </TabsContent>

        <TabsContent value="audit" className="mt-0">
          <LogoAuditLog logs={auditLogs} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default LogoManagerPage;
