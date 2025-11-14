import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, ZoomIn, ZoomOut, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PTZControlsProps {
  onClose: () => void;
}

const PTZControls = ({ onClose }: PTZControlsProps) => {
  return (
    <div className="relative bg-card/95 backdrop-blur-sm rounded-lg border border-primary/30 p-6 shadow-2xl">
      <Button
        size="sm"
        variant="ghost"
        onClick={onClose}
        className="absolute top-2 right-2 h-6 w-6 p-0 hover:bg-control-hover"
      >
        <X className="h-4 w-4" />
      </Button>

      <h3 className="text-sm font-semibold mb-4 text-foreground">PTZ Controls</h3>

      <div className="flex flex-col items-center gap-4">
        {/* Pan/Tilt Controls */}
        <div className="grid grid-cols-3 gap-2">
          <div></div>
          <Button
            size="sm"
            variant="secondary"
            className="h-10 w-10 hover:bg-control-hover"
          >
            <ArrowUp className="h-5 w-5" />
          </Button>
          <div></div>

          <Button
            size="sm"
            variant="secondary"
            className="h-10 w-10 hover:bg-control-hover"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="h-10 w-10 rounded-md bg-muted/30 border border-border"></div>
          <Button
            size="sm"
            variant="secondary"
            className="h-10 w-10 hover:bg-control-hover"
          >
            <ArrowRight className="h-5 w-5" />
          </Button>

          <div></div>
          <Button
            size="sm"
            variant="secondary"
            className="h-10 w-10 hover:bg-control-hover"
          >
            <ArrowDown className="h-5 w-5" />
          </Button>
          <div></div>
        </div>

        {/* Zoom Controls */}
        <div className="flex gap-2 w-full">
          <Button
            size="sm"
            variant="secondary"
            className="flex-1 hover:bg-control-hover"
          >
            <ZoomOut className="h-4 w-4 mr-1" />
            Zoom Out
          </Button>
          <Button
            size="sm"
            variant="secondary"
            className="flex-1 hover:bg-control-hover"
          >
            <ZoomIn className="h-4 w-4 mr-1" />
            Zoom In
          </Button>
        </div>
      </div>
    </div>
  );
};

export default PTZControls;
