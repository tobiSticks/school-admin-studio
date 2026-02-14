import { useState, useRef, useCallback } from 'react';
import { Upload, Image as ImageIcon, X, Crop, ZoomIn, ZoomOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Textarea } from '@/components/ui/textarea';
import { Slider } from '@/components/ui/slider';

interface LogoUploadZoneProps {
  onUpload: (file: File, options: { isFavicon?: boolean; isPrintLogo?: boolean; notes?: string }) => Promise<string | null>;
  isUploading: boolean;
}

export const LogoUploadZone = ({ onUpload, isUploading }: LogoUploadZoneProps) => {
  const [preview, setPreview] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isFavicon, setIsFavicon] = useState(false);
  const [isPrintLogo, setIsPrintLogo] = useState(false);
  const [notes, setNotes] = useState('');
  const [scale, setScale] = useState([100]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback((file: File) => {
    const validTypes = ['image/png', 'image/jpeg', 'image/svg+xml', 'image/webp'];
    if (!validTypes.includes(file.type)) return;
    if (file.size > 5 * 1024 * 1024) return;

    setSelectedFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result as string);
    reader.readAsDataURL(file);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, [handleFile]);

  const handleUpload = async () => {
    if (!selectedFile) return;
    const result = await onUpload(selectedFile, { isFavicon, isPrintLogo, notes: notes || undefined });
    if (result) {
      setPreview(null);
      setSelectedFile(null);
      setIsFavicon(false);
      setIsPrintLogo(false);
      setNotes('');
      setScale([100]);
    }
  };

  const clearPreview = () => {
    setPreview(null);
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <Card className="border-primary/20 bg-gradient-to-br from-card via-card to-primary/[0.02] shadow-lg">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-lg">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
            <Upload className="h-4 w-4 text-primary" />
          </div>
          Upload New Logo
        </CardTitle>
        <CardDescription>
          Accepted formats: PNG, JPG, SVG, WebP · Max 5MB · Recommended: 512×512px
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* Drop Zone */}
        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`
            relative cursor-pointer rounded-xl border-2 border-dashed transition-all duration-300 p-8
            flex flex-col items-center justify-center gap-3 min-h-[200px]
            ${isDragging
              ? 'border-primary bg-primary/5 scale-[1.01] shadow-[0_0_20px_hsl(var(--primary)/0.15)]'
              : 'border-muted-foreground/20 hover:border-primary/40 hover:bg-muted/30'
            }
          `}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/svg+xml,image/webp"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
            className="hidden"
          />
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
            <ImageIcon className="h-7 w-7 text-primary" />
          </div>
          <div className="text-center">
            <p className="font-medium text-foreground">
              {isDragging ? 'Drop your logo here' : 'Click or drag & drop'}
            </p>
            <p className="text-sm text-muted-foreground mt-1">PNG, JPG, SVG, or WebP up to 5MB</p>
          </div>
        </div>

        {/* Preview Section */}
        {preview && selectedFile && (
          <div className="space-y-4 rounded-xl border border-border/50 bg-muted/20 p-5">
            <div className="flex items-start justify-between">
              <h4 className="text-sm font-semibold text-foreground">Preview</h4>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={clearPreview}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* Image Preview with Scale */}
            <div className="flex flex-col sm:flex-row gap-5">
              <div className="relative flex items-center justify-center rounded-xl border border-border bg-[repeating-conic-gradient(hsl(var(--muted))_0%_25%,transparent_0%_50%)] bg-[length:16px_16px] min-h-[180px] w-full sm:w-[220px] overflow-hidden">
                <img
                  src={preview}
                  alt="Preview"
                  className="max-h-[180px] max-w-full object-contain transition-transform duration-200"
                  style={{ transform: `scale(${scale[0] / 100})` }}
                />
              </div>
              <div className="flex-1 space-y-3">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-muted-foreground">File:</span>
                    <p className="font-medium truncate">{selectedFile.name}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Size:</span>
                    <p className="font-medium">{(selectedFile.size / 1024).toFixed(1)} KB</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Type:</span>
                    <p className="font-medium">{selectedFile.type.split('/')[1].toUpperCase()}</p>
                  </div>
                </div>

                {/* Scale Slider */}
                <div className="space-y-2">
                  <Label className="flex items-center gap-2 text-xs">
                    <Crop className="h-3.5 w-3.5" /> Preview Scale
                  </Label>
                  <div className="flex items-center gap-2">
                    <ZoomOut className="h-3.5 w-3.5 text-muted-foreground" />
                    <Slider value={scale} onValueChange={setScale} min={25} max={200} step={5} className="flex-1" />
                    <ZoomIn className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-xs font-mono w-10 text-right">{scale[0]}%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Options */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex items-center gap-2">
                <Checkbox id="favicon" checked={isFavicon} onCheckedChange={(v) => setIsFavicon(!!v)} />
                <Label htmlFor="favicon" className="text-sm cursor-pointer">Use as browser favicon</Label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox id="printLogo" checked={isPrintLogo} onCheckedChange={(v) => setIsPrintLogo(!!v)} />
                <Label htmlFor="printLogo" className="text-sm cursor-pointer">Use for print/PDF</Label>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="notes" className="text-sm">Notes (optional)</Label>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Updated 2025 version with new crest"
                className="resize-none h-16"
                maxLength={200}
              />
            </div>

            <Button onClick={handleUpload} disabled={isUploading} className="w-full sm:w-auto">
              {isUploading ? (
                <>
                  <span className="animate-spin mr-2">⏳</span>
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" />
                  Upload & Save Logo
                </>
              )}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
