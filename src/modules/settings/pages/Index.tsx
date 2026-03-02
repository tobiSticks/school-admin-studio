import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useSettings } from "../contexts/SettingsContext";
import { SchoolSettingsTab } from "../components/SchoolSettingsTab";
import { AcademicSettingsTab } from "../components/AcademicSettingsTab";
import { FinanceSettingsTab } from "../components/FinanceSettingsTab";
import { CommunicationSettingsTab } from "../components/CommunicationSettingsTab";
import { SecuritySettingsTab } from "../components/SecuritySettingsTab";
import { ModulesSettingsTab } from "../components/ModulesSettingsTab";
import { AdmissionSettingsTab } from "../components/AdmissionSettingsTab";
import { SyncSettings } from "@/components/settings/SyncSettings";
import { ThemeSettingsTab } from "../components/ThemeSettingsTab";
import { 
  School, 
  GraduationCap, 
  Wallet, 
  MessageSquare, 
  Shield, 
  Layers,
  Save,
  RotateCcw,
  Settings,
  RefreshCw,
  UserPlus,
  Palette
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const SettingsPage = () => {
  const [activeTab, setActiveTab] = useState("school");
  const { resetSettings, isLoading } = useSettings();
  const { toast } = useToast();

  const handleSave = () => {
    toast({
      title: "Settings Saved",
      description: "Your settings have been saved successfully.",
    });
  };

  const handleResetAll = () => {
    resetSettings();
    toast({
      title: "Settings Reset",
      description: "All settings have been restored to defaults.",
      variant: "destructive",
    });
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
            <Settings className="h-7 w-7" />
            System Settings
          </h1>
          <p className="text-muted-foreground mt-1">
            Configure and manage settings across all modules
          </p>
        </div>
        <div className="flex gap-2">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" size="sm">
                <RotateCcw className="h-4 w-4 mr-2" />
                Reset All
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Reset All Settings?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will restore all settings to their default values. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleResetAll}>Reset All</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <Button size="sm" onClick={handleSave}>
            <Save className="h-4 w-4 mr-2" />
            Save Changes
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 md:grid-cols-9 h-auto gap-1 bg-muted/50 p-1">
          <TabsTrigger 
            value="school" 
            className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2 py-2 px-2 text-xs sm:text-sm"
          >
            <School className="h-4 w-4 shrink-0" />
            <span className="truncate">School</span>
          </TabsTrigger>
          <TabsTrigger 
            value="academic" 
            className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2 py-2 px-2 text-xs sm:text-sm"
          >
            <GraduationCap className="h-4 w-4 shrink-0" />
            <span className="truncate">Academic</span>
          </TabsTrigger>
          <TabsTrigger 
            value="finance" 
            className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2 py-2 px-2 text-xs sm:text-sm"
          >
            <Wallet className="h-4 w-4 shrink-0" />
            <span className="truncate">Finance</span>
          </TabsTrigger>
          <TabsTrigger 
            value="communication" 
            className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2 py-2 px-2 text-xs sm:text-sm"
          >
            <MessageSquare className="h-4 w-4 shrink-0" />
            <span className="truncate">Comms</span>
          </TabsTrigger>
          <TabsTrigger 
            value="security" 
            className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2 py-2 px-2 text-xs sm:text-sm"
          >
            <Shield className="h-4 w-4 shrink-0" />
            <span className="truncate">Security</span>
          </TabsTrigger>
          <TabsTrigger 
            value="modules" 
            className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2 py-2 px-2 text-xs sm:text-sm"
          >
            <Layers className="h-4 w-4 shrink-0" />
            <span className="truncate">Modules</span>
          </TabsTrigger>
          <TabsTrigger 
            value="sync" 
            className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2 py-2 px-2 text-xs sm:text-sm"
          >
            <RefreshCw className="h-4 w-4 shrink-0" />
            <span className="truncate">Sync</span>
          </TabsTrigger>
          <TabsTrigger 
            value="admission" 
            className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2 py-2 px-2 text-xs sm:text-sm"
          >
            <UserPlus className="h-4 w-4 shrink-0" />
            <span className="truncate">Admission</span>
          </TabsTrigger>
          <TabsTrigger 
            value="themes" 
            className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2 py-2 px-2 text-xs sm:text-sm"
          >
            <Palette className="h-4 w-4 shrink-0" />
            <span className="truncate">Themes</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="school">
          <SchoolSettingsTab />
        </TabsContent>

        <TabsContent value="academic">
          <AcademicSettingsTab />
        </TabsContent>

        <TabsContent value="finance">
          <FinanceSettingsTab />
        </TabsContent>

        <TabsContent value="communication">
          <CommunicationSettingsTab />
        </TabsContent>

        <TabsContent value="security">
          <SecuritySettingsTab />
        </TabsContent>

        <TabsContent value="modules">
          <ModulesSettingsTab />
        </TabsContent>

        <TabsContent value="sync">
          <SyncSettings />
        </TabsContent>

        <TabsContent value="admission">
          <AdmissionSettingsTab />
        </TabsContent>

        <TabsContent value="themes">
          <ThemeSettingsTab />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SettingsPage;
