import { useState } from "react";
import { Plus, Edit2, Trash2, Link, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { ScrollArea } from "@/components/ui/scroll-area";

export interface Camera {
  id: string;
  location: string;
  isOnline: boolean;
  hasAlert?: boolean;
  isPTZ?: boolean;
  streamUrl?: string;
}

interface CameraManagementProps {
  cameras: Camera[];
  onCamerasChange: (cameras: Camera[]) => void;
}

const CameraManagement = ({ cameras, onCamerasChange }: CameraManagementProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [editingCamera, setEditingCamera] = useState<Camera | null>(null);
  const [formData, setFormData] = useState({
    id: "",
    location: "",
    streamUrl: "",
    isOnline: true,
    isPTZ: false,
  });

  const resetForm = () => {
    setFormData({
      id: "",
      location: "",
      streamUrl: "",
      isOnline: true,
      isPTZ: false,
    });
    setEditingCamera(null);
  };

  const handleOpen = (camera?: Camera) => {
    if (camera) {
      setEditingCamera(camera);
      setFormData({
        id: camera.id,
        location: camera.location,
        streamUrl: camera.streamUrl || "",
        isOnline: camera.isOnline,
        isPTZ: camera.isPTZ || false,
      });
    } else {
      resetForm();
    }
    setIsOpen(true);
  };

  const handleSave = () => {
    if (!formData.id.trim() || !formData.location.trim()) {
      toast.error("Camera ID and Location are required");
      return;
    }

    const newCamera: Camera = {
      id: formData.id.trim(),
      location: formData.location.trim(),
      isOnline: formData.isOnline,
      isPTZ: formData.isPTZ,
      streamUrl: formData.streamUrl.trim() || undefined,
    };

    if (editingCamera) {
      const updated = cameras.map(c => c.id === editingCamera.id ? newCamera : c);
      onCamerasChange(updated);
      toast.success("Camera updated successfully");
    } else {
      if (cameras.some(c => c.id === newCamera.id)) {
        toast.error("Camera ID already exists");
        return;
      }
      onCamerasChange([...cameras, newCamera]);
      toast.success("Camera added successfully");
    }

    setIsOpen(false);
    resetForm();
  };

  const handleDelete = (id: string) => {
    onCamerasChange(cameras.filter(c => c.id !== id));
    toast.success("Camera removed");
  };

  return (
    <>
      <Button onClick={() => handleOpen()} size="sm" className="gap-2">
        <Plus className="h-4 w-4" />
        Add Camera
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingCamera ? "Edit Camera" : "Add External Camera"}</DialogTitle>
          </DialogHeader>
          
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="cameraId">Camera ID *</Label>
                <Input
                  id="cameraId"
                  placeholder="e.g., NYC-TimesSquare"
                  value={formData.id}
                  onChange={(e) => setFormData({ ...formData, id: e.target.value })}
                  disabled={!!editingCamera}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Location *</Label>
                <Input
                  id="location"
                  placeholder="e.g., Times Square, New York"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="streamUrl" className="flex items-center gap-2">
                <Globe className="h-4 w-4" />
                Live Stream URL
              </Label>
              <Input
                id="streamUrl"
                placeholder="e.g., http://97.68.104.34/aca/index.html#view"
                value={formData.streamUrl}
                onChange={(e) => setFormData({ ...formData, streamUrl: e.target.value })}
              />
              <p className="text-xs text-muted-foreground">
                Enter the URL of a live CCTV camera stream. Supports HTTP/HTTPS iframe-compatible streams.
              </p>
            </div>

            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <Switch
                  id="isOnline"
                  checked={formData.isOnline}
                  onCheckedChange={(checked) => setFormData({ ...formData, isOnline: checked })}
                />
                <Label htmlFor="isOnline">Online</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  id="isPTZ"
                  checked={formData.isPTZ}
                  onCheckedChange={(checked) => setFormData({ ...formData, isPTZ: checked })}
                />
                <Label htmlFor="isPTZ">PTZ Controls</Label>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>{editingCamera ? "Update" : "Add Camera"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Camera List Dialog - Accessible from Dashboard */}
      {cameras.length > 0 && (
        <Dialog>
          <ScrollArea className="max-h-[400px]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Camera ID</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Stream</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {cameras.map((camera) => (
                  <TableRow key={camera.id}>
                    <TableCell className="font-medium">{camera.id}</TableCell>
                    <TableCell>{camera.location}</TableCell>
                    <TableCell>
                      {camera.streamUrl ? (
                        <Badge variant="outline" className="gap-1">
                          <Link className="h-3 w-3" />
                          External
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground">Local</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant={camera.isOnline ? "default" : "secondary"}>
                        {camera.isOnline ? "Online" : "Offline"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button size="sm" variant="ghost" onClick={() => handleOpen(camera)}>
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => handleDelete(camera.id)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </ScrollArea>
        </Dialog>
      )}
    </>
  );
};

export default CameraManagement;
