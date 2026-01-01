import { useState, useRef } from "react";
import { Camera, Upload, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface PictureUploadProps {
  onImageChange?: (image: string | null) => void;
}

const PictureUpload = ({ onImageChange }: PictureUploadProps) => {
  const [image, setImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setImage(result);
        onImageChange?.(result);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4 text-card-foreground">Student Picture</h3>
      <div className="flex flex-col md:flex-row gap-6 items-start">
        <div className="flex-shrink-0">
          <div className="w-48 h-48 border-2 border-dashed border-border rounded-lg flex items-center justify-center bg-muted/30 overflow-hidden">
            {image ? (
              <img src={image} alt="Student" className="w-full h-full object-cover" />
            ) : (
              <User className="h-20 w-20 text-muted-foreground" />
            )}
          </div>
        </div>
        <div className="flex flex-col gap-3 flex-1">
          <p className="text-sm text-muted-foreground mb-2">
            Upload or take a passport-sized photograph of the student
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileUpload}
          />
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="user"
            className="hidden"
            onChange={handleFileUpload}
          />
          <Button
            type="button"
            variant="outline"
            className="w-full md:w-auto"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="mr-2 h-4 w-4" />
            Upload Picture
          </Button>
          <Button
            type="button"
            variant="outline"
            className="w-full md:w-auto"
            onClick={() => cameraInputRef.current?.click()}
          >
            <Camera className="mr-2 h-4 w-4" />
            Take Picture
          </Button>
        </div>
      </div>
    </Card>
  );
};

export default PictureUpload;
