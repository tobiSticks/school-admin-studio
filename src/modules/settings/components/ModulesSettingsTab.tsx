import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useSettings } from "../contexts/SettingsContext";
import { 
  BookOpen, 
  Library, 
  Bus, 
  Building2, 
  ShoppingCart, 
  Video, 
  Users, 
  Package 
} from "lucide-react";

export const ModulesSettingsTab = () => {
  const { settings, updateSettings } = useSettings();
  const { modules } = settings;

  const modulesList = [
    {
      key: 'elearningEnabled' as const,
      label: 'E-Learning',
      description: 'Online courses, lessons, and learning materials',
      icon: BookOpen,
    },
    {
      key: 'libraryEnabled' as const,
      label: 'Library',
      description: 'Book management and borrowing system',
      icon: Library,
    },
    {
      key: 'transportEnabled' as const,
      label: 'Transport',
      description: 'School bus routes and transport management',
      icon: Bus,
    },
    {
      key: 'hostelEnabled' as const,
      label: 'Hostel/Boarding',
      description: 'Hostel room allocation and management',
      icon: Building2,
    },
    {
      key: 'shopEnabled' as const,
      label: 'School Shop',
      description: 'Online shop for school items and uniforms',
      icon: ShoppingCart,
    },
    {
      key: 'videoConferenceEnabled' as const,
      label: 'Video Conference',
      description: 'Virtual meetings and online classes',
      icon: Video,
    },
    {
      key: 'alumniEnabled' as const,
      label: 'Alumni',
      description: 'Alumni network and tracking',
      icon: Users,
    },
    {
      key: 'inventoryEnabled' as const,
      label: 'Inventory',
      description: 'School assets and inventory management',
      icon: Package,
    },
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Module Management</CardTitle>
          <CardDescription>
            Enable or disable system modules. Disabled modules will be hidden from the navigation.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {modulesList.map((module) => (
            <div key={module.key} className="flex items-center justify-between py-2 border-b last:border-0">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-muted">
                  <module.icon className="h-5 w-5 text-muted-foreground" />
                </div>
                <div className="space-y-0.5">
                  <Label className="text-base">{module.label}</Label>
                  <p className="text-sm text-muted-foreground">{module.description}</p>
                </div>
              </div>
              <Switch
                checked={modules[module.key]}
                onCheckedChange={(checked) => 
                  updateSettings('modules', { [module.key]: checked })
                }
              />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};
