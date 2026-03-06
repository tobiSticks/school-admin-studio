import { useRef, useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Eraser, Check, Upload, Pen, Trash2 } from "lucide-react";
import type { SavedSignature } from "../types";

interface SignaturePadProps {
  onSave: (dataUrl: string, saveForLater: boolean) => void;
  onCancel: () => void;
  savedSignatures?: SavedSignature[];
  onDeleteSaved?: (id: string) => void;
}

export function SignaturePad({ onSave, onCancel, savedSignatures = [], onDeleteSaved }: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [uploadedDataUrl, setUploadedDataUrl] = useState<string | null>(null);
  const [saveForLater, setSaveForLater] = useState(false);
  const [activeTab, setActiveTab] = useState<string>(savedSignatures.length > 0 ? "saved" : "draw");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * 2;
    canvas.height = rect.height * 2;
    ctx.scale(2, 2);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "#1a1a2e";

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, rect.width, rect.height);

    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(20, rect.height - 40);
    ctx.lineTo(rect.width - 20, rect.height - 40);
    ctx.stroke();

    ctx.strokeStyle = "#1a1a2e";
    ctx.lineWidth = 2.5;
  }, []);

  const getPos = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    if ("touches" in e) {
      return { x: e.touches[0].clientX - rect.left, y: e.touches[0].clientY - rect.top };
    }
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const startDraw = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    setIsDrawing(true);
    setHasDrawn(true);
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const pos = getPos(e);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    if (!isDrawing) return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const pos = getPos(e);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  };

  const stopDraw = () => setIsDrawing(false);

  const clear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(20, rect.height - 40);
    ctx.lineTo(rect.width - 20, rect.height - 40);
    ctx.stroke();
    ctx.strokeStyle = "#1a1a2e";
    ctx.lineWidth = 2.5;
    setHasDrawn(false);
  };

  const saveDrawn = () => {
    if (!canvasRef.current || !hasDrawn) return;
    const dataUrl = canvasRef.current.toDataURL("image/png");
    onSave(dataUrl, saveForLater);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return;

    const reader = new FileReader();
    reader.onload = () => {
      setUploadedDataUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const saveUploaded = () => {
    if (!uploadedDataUrl) return;
    onSave(uploadedDataUrl, saveForLater);
  };

  const selectSaved = (sig: SavedSignature) => {
    onSave(sig.signature_data, false);
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">Choose how to apply your signature</p>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="w-full grid grid-cols-3">
          <TabsTrigger value="draw" className="text-xs gap-1"><Pen className="h-3 w-3" /> Draw</TabsTrigger>
          <TabsTrigger value="upload" className="text-xs gap-1"><Upload className="h-3 w-3" /> Upload</TabsTrigger>
          <TabsTrigger value="saved" className="text-xs gap-1" disabled={savedSignatures.length === 0}>
            Saved ({savedSignatures.length})
          </TabsTrigger>
        </TabsList>

        {/* Draw Tab */}
        <TabsContent value="draw" className="space-y-3">
          <div className="border-2 border-dashed border-border rounded-xl overflow-hidden bg-white">
            <canvas
              ref={canvasRef}
              className="w-full h-[200px] cursor-crosshair touch-none"
              onMouseDown={startDraw}
              onMouseMove={draw}
              onMouseUp={stopDraw}
              onMouseLeave={stopDraw}
              onTouchStart={startDraw}
              onTouchMove={draw}
              onTouchEnd={stopDraw}
            />
          </div>
          <div className="flex items-center gap-2">
            <Checkbox id="save-sig" checked={saveForLater} onCheckedChange={(v) => setSaveForLater(!!v)} />
            <Label htmlFor="save-sig" className="text-xs text-muted-foreground cursor-pointer">Save for future use</Label>
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" size="sm" onClick={clear}><Eraser className="h-4 w-4 mr-1" /> Clear</Button>
            <Button variant="outline" size="sm" onClick={onCancel}>Cancel</Button>
            <Button size="sm" onClick={saveDrawn} disabled={!hasDrawn}><Check className="h-4 w-4 mr-1" /> Apply</Button>
          </div>
        </TabsContent>

        {/* Upload Tab */}
        <TabsContent value="upload" className="space-y-3">
          <input ref={fileInputRef} type="file" accept="image/png,image/jpeg,image/jpg,image/webp" className="hidden" onChange={handleFileUpload} />
          {!uploadedDataUrl ? (
            <div
              className="border-2 border-dashed border-border rounded-xl p-8 text-center cursor-pointer hover:border-primary/40 transition-colors"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
              <p className="text-sm font-medium text-foreground">Click to upload signature image</p>
              <p className="text-xs text-muted-foreground mt-1">PNG, JPG — transparent background recommended</p>
            </div>
          ) : (
            <div className="border rounded-xl p-4 bg-white flex flex-col items-center gap-3">
              <img src={uploadedDataUrl} alt="Uploaded signature" className="max-h-[120px] max-w-full object-contain" />
              <Button variant="outline" size="sm" onClick={() => { setUploadedDataUrl(null); fileInputRef.current!.value = ""; }}>
                Change Image
              </Button>
            </div>
          )}
          <div className="flex items-center gap-2">
            <Checkbox id="save-upload" checked={saveForLater} onCheckedChange={(v) => setSaveForLater(!!v)} />
            <Label htmlFor="save-upload" className="text-xs text-muted-foreground cursor-pointer">Save for future use</Label>
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="outline" size="sm" onClick={onCancel}>Cancel</Button>
            <Button size="sm" onClick={saveUploaded} disabled={!uploadedDataUrl}><Check className="h-4 w-4 mr-1" /> Apply</Button>
          </div>
        </TabsContent>

        {/* Saved Signatures Tab */}
        <TabsContent value="saved" className="space-y-3">
          {savedSignatures.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">No saved signatures yet</p>
          ) : (
            <div className="grid grid-cols-2 gap-3 max-h-[250px] overflow-y-auto">
              {savedSignatures.map((sig) => (
                <div
                  key={sig.id}
                  className="border rounded-lg p-3 bg-white cursor-pointer hover:border-primary/50 hover:shadow-sm transition-all group relative"
                  onClick={() => selectSaved(sig)}
                >
                  <img src={sig.signature_data} alt={sig.label} className="h-16 w-full object-contain" />
                  <p className="text-xs text-muted-foreground text-center mt-1 truncate">{sig.label}</p>
                  {onDeleteSaved && (
                    <button
                      className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 p-1 rounded bg-destructive/10 hover:bg-destructive/20 transition-opacity"
                      onClick={(e) => { e.stopPropagation(); onDeleteSaved(sig.id); }}
                    >
                      <Trash2 className="h-3 w-3 text-destructive" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
          <div className="flex gap-2 justify-end">
            <Button variant="outline" size="sm" onClick={onCancel}>Cancel</Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
