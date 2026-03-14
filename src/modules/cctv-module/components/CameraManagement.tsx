import { useState } from "react";
import { Plus, Pencil, Trash2, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { CCTVCamera } from "../hooks/useCCTVDB";

interface Props {
  cameras: CCTVCamera[];
  onAdd: (camera: Partial<CCTVCamera>) => void;
  onUpdate: (id: string, updates: Partial<CCTVCamera>) => void;
  onDelete: (id: string) => void;
}

const emptyForm = {
  camera_name: "",
  location: "",
  group_name: "General",
  is_online: true,
  is_ptz: false,
  stream_url: "",
  stream_type: "iframe",
  status: "active",
};

export default function CameraManagement({ cameras, onAdd, onUpdate, onDelete }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);

  const openAdd = () => { setForm(emptyForm); setEditId(null); setIsOpen(true); };
  const openEdit = (cam: CCTVCamera) => {
    setForm({
      camera_name: cam.camera_name,
      location: cam.location,
      group_name: cam.group_name,
      is_online: cam.is_online,
      is_ptz: cam.is_ptz,
      stream_url: cam.stream_url || "",
      stream_type: cam.stream_type,
      status: cam.status,
    });
    setEditId(cam.id);
    setIsOpen(true);
  };

  const handleSave = () => {
    const payload = { ...form, stream_url: form.stream_url || null };
    if (editId) {
      onUpdate(editId, payload);
    } else {
      onAdd(payload);
    }
    setIsOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-foreground">Camera Management</h2>
        <Button onClick={openAdd} size="sm">
          <Plus className="h-4 w-4 mr-2" /> Add Camera
        </Button>
      </div>

      {cameras.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Video className="h-12 w-12 mx-auto mb-3 opacity-40" />
          <p>No cameras configured yet.</p>
          <Button onClick={openAdd} variant="outline" className="mt-4">
            <Plus className="h-4 w-4 mr-2" /> Add Your First Camera
          </Button>
        </div>
      ) : (
        <div className="border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Group</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>PTZ</TableHead>
                <TableHead>Stream</TableHead>
                <TableHead className="w-[100px]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {cameras.map((cam) => (
                <TableRow key={cam.id}>
                  <TableCell className="font-medium">{cam.camera_name}</TableCell>
                  <TableCell>{cam.location}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{cam.group_name}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={cam.is_online ? "default" : "secondary"} className={cam.is_online ? "bg-green-600" : ""}>
                      {cam.is_online ? "Online" : "Offline"}
                    </Badge>
                  </TableCell>
                  <TableCell>{cam.is_ptz ? "Yes" : "No"}</TableCell>
                  <TableCell className="max-w-[200px] truncate text-xs text-muted-foreground">
                    {cam.stream_url || "—"}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button size="sm" variant="ghost" onClick={() => openEdit(cam)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="ghost" className="text-destructive" onClick={() => onDelete(cam.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editId ? "Edit Camera" : "Add Camera"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Camera Name</Label>
              <Input value={form.camera_name} onChange={(e) => setForm({ ...form, camera_name: e.target.value })} placeholder="e.g. Classroom-1" />
            </div>
            <div className="space-y-2">
              <Label>Location</Label>
              <Input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="e.g. Building A, Floor 1" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Group</Label>
                <Input value={form.group_name} onChange={(e) => setForm({ ...form, group_name: e.target.value })} placeholder="General" />
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                    <SelectItem value="maintenance">Maintenance</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Stream URL</Label>
              <Input value={form.stream_url} onChange={(e) => setForm({ ...form, stream_url: e.target.value })} placeholder="https://..." />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Stream Type</Label>
                <Select value={form.stream_type} onValueChange={(v) => setForm({ ...form, stream_type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="iframe">Iframe</SelectItem>
                    <SelectItem value="hls">HLS</SelectItem>
                    <SelectItem value="image">Image/MJPEG</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-4 pt-2">
                <div className="flex items-center gap-2">
                  <Switch checked={form.is_online} onCheckedChange={(v) => setForm({ ...form, is_online: v })} />
                  <Label>Online</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch checked={form.is_ptz} onCheckedChange={(v) => setForm({ ...form, is_ptz: v })} />
                  <Label>PTZ Capable</Label>
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={!form.camera_name}>
              {editId ? "Save Changes" : "Add Camera"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
