import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCustomization } from "../contexts/CustomizationContext";
import { Calendar, GraduationCap, FileText, BookOpen, Video, Library } from "lucide-react";

export const AcademicCustomizationTab = () => {
  const { customization, updateCustomization } = useCustomization();
  const { academic } = customization;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Timetable Settings
          </CardTitle>
          <CardDescription>Configure timetable display preferences</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label>Default View</Label>
              <Select
                value={academic.timetable.defaultView}
                onValueChange={(v: 'day' | 'week' | 'month') => 
                  updateCustomization('academic', { timetable: { defaultView: v } })
                }
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="day">Daily View</SelectItem>
                  <SelectItem value="week">Weekly View</SelectItem>
                  <SelectItem value="month">Monthly View</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Color Scheme</Label>
              <Select
                value={academic.timetable.colorScheme}
                onValueChange={(v: 'subject' | 'teacher' | 'class') => 
                  updateCustomization('academic', { timetable: { colorScheme: v } })
                }
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="subject">By Subject</SelectItem>
                  <SelectItem value="teacher">By Teacher</SelectItem>
                  <SelectItem value="class">By Class</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Slot Duration (min)</Label>
              <Input
                type="number"
                min={15}
                max={120}
                value={academic.timetable.slotDuration}
                onChange={(e) => updateCustomization('academic', { timetable: { slotDuration: Number(e.target.value) } })}
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Start Hour</Label>
              <Input
                type="number"
                min={0}
                max={12}
                value={academic.timetable.startHour}
                onChange={(e) => updateCustomization('academic', { timetable: { startHour: Number(e.target.value) } })}
              />
            </div>
            <div className="space-y-2">
              <Label>End Hour</Label>
              <Input
                type="number"
                min={12}
                max={23}
                value={academic.timetable.endHour}
                onChange={(e) => updateCustomization('academic', { timetable: { endHour: Number(e.target.value) } })}
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Show Weekends</Label>
              <p className="text-sm text-muted-foreground">Include Saturday and Sunday in timetable</p>
            </div>
            <Switch
              checked={academic.timetable.showWeekends}
              onCheckedChange={(checked) => updateCustomization('academic', { timetable: { showWeekends: checked } })}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5" />
            Grading Settings
          </CardTitle>
          <CardDescription>Configure grading display and calculation</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Rounding Method</Label>
              <Select
                value={academic.grading.roundingMethod}
                onValueChange={(v: 'up' | 'down' | 'nearest') => 
                  updateCustomization('academic', { grading: { roundingMethod: v } })
                }
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="up">Round Up</SelectItem>
                  <SelectItem value="down">Round Down</SelectItem>
                  <SelectItem value="nearest">Round Nearest</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Decimal Places</Label>
              <Input
                type="number"
                min={0}
                max={4}
                value={academic.grading.decimalPlaces}
                onChange={(e) => updateCustomization('academic', { grading: { decimalPlaces: Number(e.target.value) } })}
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
              <Label>Show Percentage</Label>
              <Switch
                checked={academic.grading.showPercentage}
                onCheckedChange={(checked) => updateCustomization('academic', { grading: { showPercentage: checked } })}
              />
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
              <Label>Show Grade</Label>
              <Switch
                checked={academic.grading.showGrade}
                onCheckedChange={(checked) => updateCustomization('academic', { grading: { showGrade: checked } })}
              />
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
              <Label>Show Ranking</Label>
              <Switch
                checked={academic.grading.showRanking}
                onCheckedChange={(checked) => updateCustomization('academic', { grading: { showRanking: checked } })}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Assignment Settings
          </CardTitle>
          <CardDescription>Configure assignment defaults and policies</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Default Due Days</Label>
              <Input
                type="number"
                min={1}
                max={30}
                value={academic.assignments.defaultDueDays}
                onChange={(e) => updateCustomization('academic', { assignments: { defaultDueDays: Number(e.target.value) } })}
              />
            </div>
            <div className="space-y-2">
              <Label>Late Penalty (%)</Label>
              <Input
                type="number"
                min={0}
                max={100}
                value={academic.assignments.latePenaltyPercentage}
                onChange={(e) => updateCustomization('academic', { assignments: { latePenaltyPercentage: Number(e.target.value) } })}
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Allow Late Submission</Label>
              <p className="text-sm text-muted-foreground">Students can submit after due date</p>
            </div>
            <Switch
              checked={academic.assignments.allowLateSubmission}
              onCheckedChange={(checked) => updateCustomization('academic', { assignments: { allowLateSubmission: checked } })}
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Auto Grading</Label>
              <p className="text-sm text-muted-foreground">Enable automatic grading for supported types</p>
            </div>
            <Switch
              checked={academic.assignments.autoGradingEnabled}
              onCheckedChange={(checked) => updateCustomization('academic', { assignments: { autoGradingEnabled: checked } })}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Exam Settings
          </CardTitle>
          <CardDescription>Configure exam display and policies</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Result Visibility</Label>
              <Select
                value={academic.exams.resultVisibility}
                onValueChange={(v: 'immediate' | 'scheduled' | 'manual') => 
                  updateCustomization('academic', { exams: { resultVisibility: v } })
                }
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="immediate">Immediate</SelectItem>
                  <SelectItem value="scheduled">Scheduled</SelectItem>
                  <SelectItem value="manual">Manual Release</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Print Layout</Label>
              <Select
                value={academic.exams.printLayout}
                onValueChange={(v: 'standard' | 'compact' | 'detailed') => 
                  updateCustomization('academic', { exams: { printLayout: v } })
                }
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="standard">Standard</SelectItem>
                  <SelectItem value="compact">Compact</SelectItem>
                  <SelectItem value="detailed">Detailed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
              <Label>Show Countdown</Label>
              <Switch
                checked={academic.exams.showCountdown}
                onCheckedChange={(checked) => updateCustomization('academic', { exams: { showCountdown: checked } })}
              />
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
              <Label>Allow Retakes</Label>
              <Switch
                checked={academic.exams.allowRetakes}
                onCheckedChange={(checked) => updateCustomization('academic', { exams: { allowRetakes: checked } })}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Video className="h-5 w-5" />
            E-Learning Settings
          </CardTitle>
          <CardDescription>Configure online learning preferences</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Certificate Template</Label>
            <Select
              value={academic.elearning.certificateTemplate}
              onValueChange={(v: 'modern' | 'classic' | 'minimal') => 
                updateCustomization('academic', { elearning: { certificateTemplate: v } })
              }
            >
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="modern">Modern</SelectItem>
                <SelectItem value="classic">Classic</SelectItem>
                <SelectItem value="minimal">Minimal</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
              <Label>Video Autoplay</Label>
              <Switch
                checked={academic.elearning.videoAutoplay}
                onCheckedChange={(checked) => updateCustomization('academic', { elearning: { videoAutoplay: checked } })}
              />
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
              <Label>Show Progress Bar</Label>
              <Switch
                checked={academic.elearning.showProgressBar}
                onCheckedChange={(checked) => updateCustomization('academic', { elearning: { showProgressBar: checked } })}
              />
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
              <Label>Enable Downloads</Label>
              <Switch
                checked={academic.elearning.enableDownloads}
                onCheckedChange={(checked) => updateCustomization('academic', { elearning: { enableDownloads: checked } })}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Library className="h-5 w-5" />
            Library Settings
          </CardTitle>
          <CardDescription>Configure library module preferences</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Default Borrow Days</Label>
              <Input
                type="number"
                min={1}
                max={60}
                value={academic.library.defaultBorrowDays}
                onChange={(e) => updateCustomization('academic', { library: { defaultBorrowDays: Number(e.target.value) } })}
              />
            </div>
            <div className="space-y-2">
              <Label>Max Books Per Student</Label>
              <Input
                type="number"
                min={1}
                max={20}
                value={academic.library.maxBooksPerStudent}
                onChange={(e) => updateCustomization('academic', { library: { maxBooksPerStudent: Number(e.target.value) } })}
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
              <Label>Show Availability</Label>
              <Switch
                checked={academic.library.showAvailability}
                onCheckedChange={(checked) => updateCustomization('academic', { library: { showAvailability: checked } })}
              />
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
              <Label>Enable Reservations</Label>
              <Switch
                checked={academic.library.enableReservations}
                onCheckedChange={(checked) => updateCustomization('academic', { library: { enableReservations: checked } })}
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
