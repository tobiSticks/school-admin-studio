import { useState, useCallback, useMemo } from "react";
import { Send, Plus, X, Upload, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CategoryManager } from "../components/CategoryManager";
import { toast } from "sonner";

interface AnnouncementFormProps {
  onSubmit: (announcement: any) => void;
  userRole: "admin" | "staff";
}

export const AnnouncementForm = ({ onSubmit, userRole }: AnnouncementFormProps) => {
  const [content, setContent] = useState("");
  const [targetAudience, setTargetAudience] = useState<string[]>([]);
  const [category, setCategory] = useState("");
  const [categories, setCategories] = useState(["academic", "events", "exams", "fees", "attendance", "general"]);
  const [priority, setPriority] = useState("normal");
  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledEndDate, setScheduledEndDate] = useState("");
  const [attachments, setAttachments] = useState<string[]>([]);

  const audiences = ["students", "parents", "staff", "all"];
  const priorities = [
    { value: "low", label: "Low", color: "muted" },
    { value: "normal", label: "Normal", color: "default" },
    { value: "high", label: "High", color: "warning" },
    { value: "urgent", label: "Urgent", color: "destructive" },
  ];

  const isFormValid = useMemo(() => 
    content.trim() && targetAudience.length > 0 && category,
    [content, targetAudience.length, category]
  );

  const toggleAudience = useCallback((audience: string) => {
    setTargetAudience(prev =>
      prev.includes(audience)
        ? prev.filter(a => a !== audience)
        : [...prev, audience]
    );
  }, []);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isFormValid) {
      toast.error("Please fill in all required fields");
      return;
    }

    const announcement = {
      id: Date.now().toString(),
      title: `${category.charAt(0).toUpperCase() + category.slice(1)} Announcement`,
      content: content.trim(),
      targetAudience,
      category,
      priority,
      scheduledDate: scheduledDate || new Date().toISOString(),
      scheduledEndDate: scheduledEndDate || null,
      attachments,
      status: userRole === "admin" ? "approved" : "pending",
      createdBy: userRole,
      createdAt: new Date().toISOString(),
    };

    onSubmit(announcement);
    
    // Reset form
    setContent("");
    setTargetAudience([]);
    setCategory("");
    setPriority("normal");
    setScheduledDate("");
    setScheduledEndDate("");
    setAttachments([]);
    
    toast.success(
      userRole === "admin" 
        ? "Announcement published successfully!" 
        : "Announcement submitted for approval!"
    );
  }, [isFormValid, content, targetAudience, category, priority, scheduledDate, scheduledEndDate, attachments, userRole, onSubmit]);

  return (
    <Card className="shadow-[var(--shadow-elegant)] border-primary/10 bg-gradient-to-br from-card via-card to-primary/5">
      <CardHeader className="border-b border-border/50 bg-gradient-to-r from-primary/5 via-transparent to-secondary/5">
        <CardTitle className="flex items-center gap-2 text-xl">
          <div className="p-2 bg-primary/10 rounded-lg">
            <Sparkles className="h-5 w-5 text-primary" />
          </div>
          Create New Announcement
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="content" className="text-base font-semibold">Content *</Label>
            <Textarea
              id="content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your announcement here..."
              rows={6}
              required
              className="resize-none focus:ring-2 focus:ring-primary/20 transition-all"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <Label className="text-base font-semibold">Target Audience *</Label>
              <div className="flex flex-wrap gap-2">
                {audiences.map(audience => (
                  <Badge
                    key={audience}
                    variant={targetAudience.includes(audience) ? "default" : "outline"}
                    className="cursor-pointer capitalize text-sm py-1.5 px-3 hover:scale-105 transition-all"
                    onClick={() => toggleAudience(audience)}
                  >
                    {targetAudience.includes(audience) && <X className="h-3 w-3 mr-1" />}
                    {audience}
                  </Badge>
                ))}
              </div>
            </div>

            <CategoryManager
              categories={categories}
              onCategoriesChange={setCategories}
              selectedCategory={category}
              onSelectCategory={setCategory}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="priority" className="font-semibold">Priority</Label>
              <div className="flex flex-wrap gap-2">
                {priorities.map(p => (
                  <Badge
                    key={p.value}
                    variant={priority === p.value ? "default" : "outline"}
                    className="cursor-pointer capitalize text-sm py-1.5 px-3 hover:scale-105 transition-all"
                    onClick={() => setPriority(p.value)}
                  >
                    {p.label}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="scheduled" className="font-semibold">Start Date & Time</Label>
              <Input
                id="scheduled"
                type="datetime-local"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="scheduledEnd" className="font-semibold">End Date & Time</Label>
              <Input
                id="scheduledEnd"
                type="datetime-local"
                value={scheduledEndDate}
                onChange={(e) => setScheduledEndDate(e.target.value)}
                min={scheduledDate}
                className="focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <Button type="button" variant="outline" size="sm" className="gap-2">
              <Upload className="h-4 w-4" />
              Add Media
            </Button>
          </div>

          <Button 
            type="submit" 
            className="w-full h-12 text-base font-semibold shadow-lg hover:shadow-xl transition-all" 
            disabled={!isFormValid}
          >
            <Send className="h-5 w-5 mr-2" />
            {userRole === "admin" ? "Publish Announcement" : "Submit for Approval"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};
