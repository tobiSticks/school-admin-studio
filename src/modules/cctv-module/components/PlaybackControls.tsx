import { useState } from "react";
import { Play, Pause, SkipBack, SkipForward, Rewind, FastForward } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";

const PlaybackControls = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState([0]);
  const [speed, setSpeed] = useState(1);

  const speeds = [0.5, 1, 1.5, 2, 4];

  const handleSpeedChange = () => {
    const currentIndex = speeds.indexOf(speed);
    const nextIndex = (currentIndex + 1) % speeds.length;
    setSpeed(speeds[nextIndex]);
  };

  return (
    <div className="bg-card border-t border-border p-4">
      <div className="container mx-auto">
        {/* Timeline */}
        <div className="mb-4">
          <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
            <span>00:00:00</span>
            <span>Current: {Math.floor(progress[0] / 60)}:{(progress[0] % 60).toString().padStart(2, '0')}</span>
            <span>24:00:00</span>
          </div>
          <Slider
            value={progress}
            onValueChange={setProgress}
            max={1440}
            step={1}
            className="cursor-pointer"
          />
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-2">
          <Button
            size="sm"
            variant="secondary"
            className="hover:bg-control-hover"
          >
            <SkipBack className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            variant="secondary"
            className="hover:bg-control-hover"
          >
            <Rewind className="h-4 w-4" />
          </Button>
          <Button
            size="default"
            onClick={() => setIsPlaying(!isPlaying)}
            className="bg-primary hover:bg-primary/90"
          >
            {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
          </Button>
          <Button
            size="sm"
            variant="secondary"
            className="hover:bg-control-hover"
          >
            <FastForward className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            variant="secondary"
            className="hover:bg-control-hover"
          >
            <SkipForward className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={handleSpeedChange}
            className="ml-4 min-w-[60px]"
          >
            {speed}x
          </Button>
        </div>

        <div className="text-center text-xs text-muted-foreground mt-3">
          Playback Mode: Historical Recording
        </div>
      </div>
    </div>
  );
};

export default PlaybackControls;
