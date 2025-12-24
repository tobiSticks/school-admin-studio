import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useSettings } from "../contexts/SettingsContext";
import { School, Mail, Phone, MapPin, Calendar, Upload, X, GraduationCap } from "lucide-react";
import { useRef } from "react";
import { useToast } from "@/hooks/use-toast";

export const SchoolSettingsTab = () => {
  const { settings, updateSettings } = useSettings();
  const { school } = settings;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid file type",
        description: "Please upload an image file (PNG, JPG, etc.)",
        variant: "destructive",
      });
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please upload an image smaller than 2MB",
        variant: "destructive",
      });
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      updateSettings('school', { schoolLogo: reader.result as string });
      toast({
        title: "Logo updated",
        description: "Your school logo has been updated successfully",
      });
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveLogo = () => {
    updateSettings('school', { schoolLogo: undefined });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    toast({
      title: "Logo removed",
      description: "School logo has been removed",
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <School className="h-5 w-5" />
            School Information
          </CardTitle>
          <CardDescription>Basic school details and branding</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Logo Upload Section */}
          <div className="space-y-3">
            <Label>School Logo</Label>
            <div className="flex items-center gap-4">
              <div className="relative h-20 w-20 rounded-xl border-2 border-dashed border-muted-foreground/25 flex items-center justify-center overflow-hidden bg-muted/50">
                {school.schoolLogo ? (
                  <>
                    <img 
                      src={school.schoolLogo} 
                      alt="School Logo" 
                      className="h-full w-full object-cover"
                    />
                    <Button
                      variant="destructive"
                      size="icon"
                      className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                      onClick={handleRemoveLogo}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </>
                ) : (
                  <GraduationCap className="h-8 w-8 text-muted-foreground/50" />
                )}
              </div>
              <div className="space-y-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                  id="logo-upload"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Upload Logo
                </Button>
                <p className="text-xs text-muted-foreground">
                  PNG, JPG up to 2MB. Recommended: 200x200px
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="schoolName">School Name</Label>
              <Input
                id="schoolName"
                value={school.schoolName}
                onChange={(e) => updateSettings('school', { schoolName: e.target.value })}
                placeholder="Enter school name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="schoolMotto">School Motto</Label>
              <Input
                id="schoolMotto"
                value={school.schoolMotto}
                onChange={(e) => updateSettings('school', { schoolMotto: e.target.value })}
                placeholder="Enter school motto"
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="schoolAddress" className="flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Address
            </Label>
            <Input
              id="schoolAddress"
              value={school.schoolAddress}
              onChange={(e) => updateSettings('school', { schoolAddress: e.target.value })}
              placeholder="Enter school address"
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="schoolEmail" className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                Email
              </Label>
              <Input
                id="schoolEmail"
                type="email"
                value={school.schoolEmail}
                onChange={(e) => updateSettings('school', { schoolEmail: e.target.value })}
                placeholder="school@example.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="schoolPhone" className="flex items-center gap-2">
                <Phone className="h-4 w-4" />
                Phone
              </Label>
              <Input
                id="schoolPhone"
                value={school.schoolPhone}
                onChange={(e) => updateSettings('school', { schoolPhone: e.target.value })}
                placeholder="+234 XXX XXX XXXX"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Academic Calendar
          </CardTitle>
          <CardDescription>Current academic session settings</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="academicYear">Academic Year</Label>
              <Select
                value={school.academicYear}
                onValueChange={(value) => updateSettings('school', { academicYear: value })}
              >
                <SelectTrigger id="academicYear">
                  <SelectValue placeholder="Select academic year" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="2023/2024">2023/2024</SelectItem>
                  <SelectItem value="2024/2025">2024/2025</SelectItem>
                  <SelectItem value="2025/2026">2025/2026</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="currentTerm">Current Term</Label>
              <Select
                value={school.currentTerm}
                onValueChange={(value) => updateSettings('school', { currentTerm: value })}
              >
                <SelectTrigger id="currentTerm">
                  <SelectValue placeholder="Select term" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="First Term">First Term</SelectItem>
                  <SelectItem value="Second Term">Second Term</SelectItem>
                  <SelectItem value="Third Term">Third Term</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
