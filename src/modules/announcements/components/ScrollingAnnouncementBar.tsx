import { useState, useEffect } from "react";
import { Megaphone, Edit2, Save, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

interface Announcement {
  id: string;
  title: string;
  content: string;
  category: string;
  status: string;
}

interface ScrollingAnnouncementBarProps {
  canEdit: boolean;
  announcements: Announcement[];
}

export const ScrollingAnnouncementBar = ({ 
  canEdit, 
  announcements
}: ScrollingAnnouncementBarProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [text, setText] = useState("Welcome to the School Management System! Check the latest announcements below.");
  const [editText, setEditText] = useState(text);

  // Cycle through announcements
  useEffect(() => {
    if (announcements.length === 0 || isEditing) return;
    
    const currentAnnouncement = announcements[currentIndex];
    const announcementText = `📢 ${currentAnnouncement.title}: ${currentAnnouncement.content}`;
    setText(announcementText);
    setEditText(announcementText);

    // Switch to next announcement every 15 seconds
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % announcements.length);
    }, 15000);

    return () => clearInterval(interval);
  }, [announcements, currentIndex, isEditing]);

  const handleSave = () => {
    setText(editText);
    setIsEditing(false);
    toast.success("Announcement bar updated successfully!");
  };

  const handleCancel = () => {
    setEditText(text);
    setIsEditing(false);
  };

  if (announcements.length === 0) return null;

  return (
    <div className="relative bg-gradient-to-r from-primary via-primary/95 to-primary shadow-lg border-b border-primary-foreground/10">
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary-foreground/5 to-transparent animate-pulse" />
      <div className="container mx-auto px-4 relative z-10">
        <div className="flex items-center gap-3 py-3.5">
          <div className="flex items-center gap-2 flex-shrink-0 px-3 py-1 bg-primary-foreground/10 rounded-full backdrop-blur-sm">
            <Megaphone className="h-4 w-4 animate-pulse" />
            <span className="text-xs font-bold tracking-wide hidden sm:inline">LIVE</span>
          </div>
          
          <div className="flex-1 overflow-hidden">
            {isEditing ? (
              <div className="flex items-center gap-2">
                <Input
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  className="bg-primary-foreground/15 border-primary-foreground/30 text-primary-foreground placeholder:text-primary-foreground/50 focus:bg-primary-foreground/20"
                  placeholder="Enter announcement text..."
                />
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={handleSave}
                  className="flex-shrink-0"
                >
                  <Save className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleCancel}
                  className="flex-shrink-0 hover:bg-primary-foreground/20"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <div className="relative flex items-center gap-2">
                <div className="flex-1 overflow-hidden">
                  <div className="animate-scroll whitespace-nowrap">
                    <span className="inline-block px-4 font-medium">{text}</span>
                    <span className="inline-block px-4 font-medium">{text}</span>
                  </div>
                </div>
                {announcements.length > 1 && (
                  <div className="flex gap-1 flex-shrink-0">
                    {announcements.map((_, idx) => (
                      <div
                        key={idx}
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          idx === currentIndex 
                            ? 'w-6 bg-primary-foreground' 
                            : 'w-1.5 bg-primary-foreground/30'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {canEdit && !isEditing && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setIsEditing(true)}
              className="flex-shrink-0 hover:bg-primary-foreground/20"
            >
              <Edit2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
      
      <style>{`
        @keyframes scroll {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
        .animate-scroll {
          display: inline-block;
          animation: scroll 30s linear infinite;
        }
        .animate-scroll:hover {
          animation-play-state: paused;
        }
      `}</style>
    </div>
  );
};
