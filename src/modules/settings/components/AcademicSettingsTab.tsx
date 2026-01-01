import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useSettings } from "../contexts/SettingsContext";
import { GraduationCap, ClipboardCheck, Timer, TrendingUp } from "lucide-react";

export const AcademicSettingsTab = () => {
  const { settings, updateSettings } = useSettings();
  const { academic } = settings;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5" />
            Grading Configuration
          </CardTitle>
          <CardDescription>Configure grading system and passing criteria</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="gradingSystem">Grading System</Label>
              <Select
                value={academic.gradingSystem}
                onValueChange={(value: 'percentage' | 'letter' | 'gpa') => 
                  updateSettings('academic', { gradingSystem: value })
                }
              >
                <SelectTrigger id="gradingSystem">
                  <SelectValue placeholder="Select grading system" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="percentage">Percentage (0-100%)</SelectItem>
                  <SelectItem value="letter">Letter Grade (A-F)</SelectItem>
                  <SelectItem value="gpa">GPA (0.0-4.0)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="passingScore">Passing Score (%)</Label>
              <Input
                id="passingScore"
                type="number"
                min={0}
                max={100}
                value={academic.passingScore}
                onChange={(e) => updateSettings('academic', { passingScore: Number(e.target.value) })}
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="examRetakePolicy">Exam Retake Policy</Label>
              <Select
                value={academic.examRetakePolicy}
                onValueChange={(value: 'allowed' | 'restricted' | 'disabled') => 
                  updateSettings('academic', { examRetakePolicy: value })
                }
              >
                <SelectTrigger id="examRetakePolicy">
                  <SelectValue placeholder="Select retake policy" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="allowed">Allowed (No restrictions)</SelectItem>
                  <SelectItem value="restricted">Restricted (Once per exam)</SelectItem>
                  <SelectItem value="disabled">Disabled</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="assignmentDuration">Default Assignment Duration (minutes)</Label>
              <Input
                id="assignmentDuration"
                type="number"
                min={5}
                value={academic.assignmentDefaultDuration}
                onChange={(e) => updateSettings('academic', { assignmentDefaultDuration: Number(e.target.value) })}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ClipboardCheck className="h-5 w-5" />
            Attendance Settings
          </CardTitle>
          <CardDescription>Configure attendance requirements and thresholds</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="attendanceRequirement">Minimum Attendance (%)</Label>
              <Input
                id="attendanceRequirement"
                type="number"
                min={0}
                max={100}
                value={academic.attendanceRequirement}
                onChange={(e) => updateSettings('academic', { attendanceRequirement: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="maxAbsences">Max Absences Allowed</Label>
              <Input
                id="maxAbsences"
                type="number"
                min={0}
                value={academic.maxAbsencesAllowed}
                onChange={(e) => updateSettings('academic', { maxAbsencesAllowed: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lateThreshold" className="flex items-center gap-2">
                <Timer className="h-4 w-4" />
                Late Arrival Threshold (min)
              </Label>
              <Input
                id="lateThreshold"
                type="number"
                min={0}
                value={academic.lateArrivalThreshold}
                onChange={(e) => updateSettings('academic', { lateArrivalThreshold: Number(e.target.value) })}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Promotion Settings
          </CardTitle>
          <CardDescription>Configure automatic promotion rules</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Auto Promotion</Label>
              <p className="text-sm text-muted-foreground">
                Automatically promote students meeting criteria
              </p>
            </div>
            <Switch
              checked={academic.autoPromotionEnabled}
              onCheckedChange={(checked) => updateSettings('academic', { autoPromotionEnabled: checked })}
            />
          </div>
          
          {academic.autoPromotionEnabled && (
            <div className="space-y-2">
              <Label htmlFor="promotionThreshold">Promotion Threshold (%)</Label>
              <Input
                id="promotionThreshold"
                type="number"
                min={0}
                max={100}
                value={academic.promotionThreshold}
                onChange={(e) => updateSettings('academic', { promotionThreshold: Number(e.target.value) })}
              />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
