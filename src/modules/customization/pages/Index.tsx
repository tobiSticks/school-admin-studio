import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useCustomization } from "../contexts/CustomizationContext";
import { DashboardCustomizationTab } from "../components/DashboardCustomizationTab";
import { AcademicCustomizationTab } from "../components/AcademicCustomizationTab";
import { AdministrativeCustomizationTab } from "../components/AdministrativeCustomizationTab";
import { FinanceCustomizationTab } from "../components/FinanceCustomizationTab";
import { CommunicationCustomizationTab } from "../components/CommunicationCustomizationTab";
import { SecurityCustomizationTab } from "../components/SecurityCustomizationTab";
import { CBTCustomizationTab } from "../components/CBTCustomizationTab";
import { TransportCustomizationTab } from "../components/TransportCustomizationTab";
import { HostelCustomizationTab } from "../components/HostelCustomizationTab";
import { BackupCustomizationTab } from "../components/BackupCustomizationTab";
import { VideoConferenceCustomizationTab } from "../components/VideoConferenceCustomizationTab";
import { ShopCustomizationTab } from "../components/ShopCustomizationTab";
import { 
  Palette, LayoutDashboard, GraduationCap, Users, Wallet, 
  MessageSquare, Shield, Save, RotateCcw, Download, Upload,
  Monitor, Bus, Building2, HardDrive, Video, ShoppingBag
} from "lucide-react";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const CustomizationPage = () => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const { resetCustomization, exportSettings, importSettings, isLoading } = useCustomization();
  const { toast } = useToast();

  const handleExport = () => {
    const data = exportSettings();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'customization-settings.json';
    a.click();
    toast({ title: "Exported", description: "Settings exported successfully." });
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (ev) => {
          const success = importSettings(ev.target?.result as string);
          toast({
            title: success ? "Imported" : "Error",
            description: success ? "Settings imported successfully." : "Failed to import settings.",
            variant: success ? "default" : "destructive",
          });
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
            <Palette className="h-7 w-7" />
            Customization
          </h1>
          <p className="text-muted-foreground mt-1">
            Customize all modules from Dashboard to Backups
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" />Export
          </Button>
          <Button variant="outline" size="sm" onClick={handleImport}>
            <Upload className="h-4 w-4 mr-2" />Import
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" size="sm">
                <RotateCcw className="h-4 w-4 mr-2" />Reset All
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Reset All Customizations?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will restore all customizations to defaults. This cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={() => { resetCustomization(); toast({ title: "Reset Complete", variant: "destructive" }); }}>
                  Reset All
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <Button size="sm" onClick={() => toast({ title: "Saved", description: "Customizations saved." })}>
            <Save className="h-4 w-4 mr-2" />Save
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 md:grid-cols-6 lg:grid-cols-12 h-auto gap-1 bg-muted/50 p-1">
          <TabsTrigger value="dashboard" className="flex flex-col items-center gap-1 py-2 text-xs">
            <LayoutDashboard className="h-4 w-4" /><span className="truncate">Dashboard</span>
          </TabsTrigger>
          <TabsTrigger value="academic" className="flex flex-col items-center gap-1 py-2 text-xs">
            <GraduationCap className="h-4 w-4" /><span className="truncate">Academic</span>
          </TabsTrigger>
          <TabsTrigger value="admin" className="flex flex-col items-center gap-1 py-2 text-xs">
            <Users className="h-4 w-4" /><span className="truncate">Admin</span>
          </TabsTrigger>
          <TabsTrigger value="finance" className="flex flex-col items-center gap-1 py-2 text-xs">
            <Wallet className="h-4 w-4" /><span className="truncate">Finance</span>
          </TabsTrigger>
          <TabsTrigger value="communication" className="flex flex-col items-center gap-1 py-2 text-xs">
            <MessageSquare className="h-4 w-4" /><span className="truncate">Comms</span>
          </TabsTrigger>
          <TabsTrigger value="security" className="flex flex-col items-center gap-1 py-2 text-xs">
            <Shield className="h-4 w-4" /><span className="truncate">Security</span>
          </TabsTrigger>
          <TabsTrigger value="cbt" className="flex flex-col items-center gap-1 py-2 text-xs">
            <Monitor className="h-4 w-4" /><span className="truncate">CBT</span>
          </TabsTrigger>
          <TabsTrigger value="transport" className="flex flex-col items-center gap-1 py-2 text-xs">
            <Bus className="h-4 w-4" /><span className="truncate">Transport</span>
          </TabsTrigger>
          <TabsTrigger value="hostel" className="flex flex-col items-center gap-1 py-2 text-xs">
            <Building2 className="h-4 w-4" /><span className="truncate">Hostel</span>
          </TabsTrigger>
          <TabsTrigger value="backup" className="flex flex-col items-center gap-1 py-2 text-xs">
            <HardDrive className="h-4 w-4" /><span className="truncate">Backup</span>
          </TabsTrigger>
          <TabsTrigger value="video" className="flex flex-col items-center gap-1 py-2 text-xs">
            <Video className="h-4 w-4" /><span className="truncate">Video</span>
          </TabsTrigger>
          <TabsTrigger value="shop" className="flex flex-col items-center gap-1 py-2 text-xs">
            <ShoppingBag className="h-4 w-4" /><span className="truncate">Shop</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard"><DashboardCustomizationTab /></TabsContent>
        <TabsContent value="academic"><AcademicCustomizationTab /></TabsContent>
        <TabsContent value="admin"><AdministrativeCustomizationTab /></TabsContent>
        <TabsContent value="finance"><FinanceCustomizationTab /></TabsContent>
        <TabsContent value="communication"><CommunicationCustomizationTab /></TabsContent>
        <TabsContent value="security"><SecurityCustomizationTab /></TabsContent>
        <TabsContent value="cbt"><CBTCustomizationTab /></TabsContent>
        <TabsContent value="transport"><TransportCustomizationTab /></TabsContent>
        <TabsContent value="hostel"><HostelCustomizationTab /></TabsContent>
        <TabsContent value="backup"><BackupCustomizationTab /></TabsContent>
        <TabsContent value="video"><VideoConferenceCustomizationTab /></TabsContent>
        <TabsContent value="shop"><ShopCustomizationTab /></TabsContent>
      </Tabs>
    </div>
  );
};

export default CustomizationPage;
