import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Plus, Search, Edit, Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

interface LessonPlan {
  id: string;
  title: string;
  subject: string;
  grade: number;
  objectives: string;
  materials: string;
  timeAllocation: number;
  teachingMethods: string;
  assessment: string;
  homework: string;
  createdBy: string;
  createdAt: string;
}

const LessonPlans = () => {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [lessonPlans, setLessonPlans] = useState<LessonPlan[]>([
    {
      id: "1",
      title: "Introduction to Fractions",
      subject: "Mathematics",
      grade: 5,
      objectives: "Students will understand basic fraction concepts",
      materials: "Worksheets, manipulatives, whiteboard",
      timeAllocation: 45,
      teachingMethods: "Interactive demonstration and practice",
      assessment: "Worksheet completion and verbal quiz",
      homework: "Complete fraction exercises 1-10",
      createdBy: "John Doe",
      createdAt: "2025-10-15T10:30:00Z",
    },
  ]);

  const [newPlan, setNewPlan] = useState<Partial<LessonPlan>>({
    title: "",
    subject: "",
    grade: 5,
    objectives: "",
    materials: "",
    timeAllocation: 45,
    teachingMethods: "",
    assessment: "",
    homework: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const plan: LessonPlan = {
      ...newPlan,
      id: Date.now().toString(),
      createdBy: "Current User",
      createdAt: new Date().toISOString(),
    } as LessonPlan;

    setLessonPlans([plan, ...lessonPlans]);
    setDialogOpen(false);
    setNewPlan({
      title: "",
      subject: "",
      grade: 5,
      objectives: "",
      materials: "",
      timeAllocation: 45,
      teachingMethods: "",
      assessment: "",
      homework: "",
    });

    toast({
      title: "Lesson Plan Created",
      description: "Your lesson plan has been successfully created.",
    });
  };

  const filteredPlans = lessonPlans.filter((plan) =>
    plan.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    plan.subject.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search lesson plans..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90">
              <Plus className="mr-2 h-4 w-4" />
              Create Lesson Plan
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Lesson Plan</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Lesson Title</Label>
                  <Input
                    id="title"
                    value={newPlan.title}
                    onChange={(e) => setNewPlan({ ...newPlan, title: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="subject">Subject</Label>
                  <Input
                    id="subject"
                    value={newPlan.subject}
                    onChange={(e) => setNewPlan({ ...newPlan, subject: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="grade">Grade Level</Label>
                  <Input
                    id="grade"
                    type="number"
                    value={newPlan.grade}
                    onChange={(e) => setNewPlan({ ...newPlan, grade: parseInt(e.target.value) })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="time">Time Allocation (minutes)</Label>
                  <Input
                    id="time"
                    type="number"
                    value={newPlan.timeAllocation}
                    onChange={(e) => setNewPlan({ ...newPlan, timeAllocation: parseInt(e.target.value) })}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="objectives">Learning Objectives</Label>
                <Textarea
                  id="objectives"
                  value={newPlan.objectives}
                  onChange={(e) => setNewPlan({ ...newPlan, objectives: e.target.value })}
                  rows={3}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="materials">Materials/Resources</Label>
                <Textarea
                  id="materials"
                  value={newPlan.materials}
                  onChange={(e) => setNewPlan({ ...newPlan, materials: e.target.value })}
                  rows={2}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="methods">Teaching Methods</Label>
                <Input
                  id="methods"
                  value={newPlan.teachingMethods}
                  onChange={(e) => setNewPlan({ ...newPlan, teachingMethods: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="assessment">Assessment Techniques</Label>
                <Input
                  id="assessment"
                  value={newPlan.assessment}
                  onChange={(e) => setNewPlan({ ...newPlan, assessment: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="homework">Homework Assignments</Label>
                <Textarea
                  id="homework"
                  value={newPlan.homework}
                  onChange={(e) => setNewPlan({ ...newPlan, homework: e.target.value })}
                  rows={2}
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-primary hover:bg-primary/90">
                  Create Plan
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Lesson Plans List */}
      <div className="grid gap-4">
        {filteredPlans.map((plan) => (
          <Card key={plan.id} className="p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-lg font-semibold text-foreground">{plan.title}</h3>
                  <Badge variant="secondary">{plan.subject}</Badge>
                  <Badge variant="outline">Grade {plan.grade}</Badge>
                </div>
                <p className="text-sm text-muted-foreground mb-3">{plan.objectives}</p>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-muted-foreground">Time:</span>{" "}
                    <span className="text-foreground">{plan.timeAllocation} minutes</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Created by:</span>{" "}
                    <span className="text-foreground">{plan.createdBy}</span>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="icon">
                  <Edit className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default LessonPlans;
