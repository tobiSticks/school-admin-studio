import { useState } from "react";
import { Plus, ExternalLink, Trash2, Film } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { CCTVRecording, CCTVCamera } from "../hooks/useCCTVDB";

interface Props {
  recordings: CCTVRecording[];
  cameras: CCTVCamera[];
  onAdd: (recording: Partial<CCTVRecording>) => void;
  onDelete: (id: string) => void;
}

export default function RecordingsTab({ recordings, cameras, onAdd, onDelete }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState({ title: "", recording_url: "", camera_id: "" });

  const handleSave = () => {
    onAdd({
      title: form.title,
      recording_url: form.recording_url,
      camera_id: form.camera_id || null,
    });
    setForm({ title: "", recording_url: "", camera_id: "" });
    setIsOpen(false);
  };

  const getCameraName = (id: string | null) => {
    if (!id) return "—";
    return cameras.find((c) => c.id === id)?.camera_name || "Deleted";
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-foreground">Recordings</h2>
        <Button onClick={() => setIsOpen(true)} size="sm">
          <Plus className="h-4 w-4 mr-2" /> Add Recording
        </Button>
      </div>

      {recordings.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Film className="h-12 w-12 mx-auto mb-3 opacity-40" />
          <p>No recordings saved yet.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {recordings.map((rec) => (
            <div key={rec.id} className="flex items-center gap-3 p-4 rounded-lg border bg-card">
              <Film className="h-5 w-5 text-muted-foreground flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground">{rec.title}</p>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="outline" className="text-xs">{getCameraName(rec.camera_id)}</Badge>
                  <span className="text-xs text-muted-foreground">
                    {new Date(rec.created_at).toLocaleDateString()}
                  </span>
                  {rec.file_size_mb && (
                    <span className="text-xs text-muted-foreground">{rec.file_size_mb} MB</span>
                  )}
                </div>
              </div>
              <Button size="sm" variant="outline" onClick={() => window.open(rec.recording_url, '_blank')}>
                <ExternalLink className="h-4 w-4 mr-1" /> Open
              </Button>
              <Button size="sm" variant="ghost" className="text-destructive" onClick={() => onDelete(rec.id)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      )}

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Recording Reference</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Entrance 2025-03-14" />
            </div>
            <div className="space-y-2">
              <Label>Recording URL</Label>
              <Input value={form.recording_url} onChange={(e) => setForm({ ...form, recording_url: e.target.value })} placeholder="https://..." />
            </div>
            <div className="space-y-2">
              <Label>Camera (optional)</Label>
              <Select value={form.camera_id} onValueChange={(v) => setForm({ ...form, camera_id: v })}>
                <SelectTrigger><SelectValue placeholder="Select camera" /></SelectTrigger>
                <SelectContent>
                  {cameras.map((cam) => (
                    <SelectItem key={cam.id} value={cam.id}>{cam.camera_name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={!form.title || !form.recording_url}>Add Recording</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
