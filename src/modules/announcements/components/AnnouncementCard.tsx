import { Calendar, User, Eye, CheckCircle, Clock, AlertCircle } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface AnnouncementCardProps {
  announcement: {
    id: string;
    title: string;
    content: string;
    category: string;
    priority: string;
    status: string;
    createdBy: string;
    createdAt: string;
    targetAudience: string[];
    views?: number;
  };
  onView: (id: string) => void;
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
  showActions?: boolean;
}

export const AnnouncementCard = ({
  announcement,
  onView,
  onApprove,
  onReject,
  showActions = false,
}: AnnouncementCardProps) => {
  const getPriorityVariant = (priority: string) => {
    switch (priority) {
      case "urgent":
        return "destructive";
      case "high":
        return "default";
      case "normal":
        return "secondary";
      default:
        return "outline";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved":
        return <CheckCircle className="h-4 w-4 text-success" />;
      case "pending":
        return <Clock className="h-4 w-4 text-warning" />;
      case "rejected":
        return <AlertCircle className="h-4 w-4 text-destructive" />;
      default:
        return null;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-NG", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <Card className="hover:shadow-[var(--shadow-elegant)] transition-all duration-300 border-l-4 border-l-primary">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-lg leading-tight mb-2 truncate">
              {announcement.title}
            </h3>
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline" className="capitalize">
                {announcement.category}
              </Badge>
              <Badge variant={getPriorityVariant(announcement.priority)} className="capitalize">
                {announcement.priority}
              </Badge>
              {announcement.targetAudience.map(audience => (
                <Badge key={audience} variant="secondary" className="capitalize text-xs">
                  {audience}
                </Badge>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {getStatusIcon(announcement.status)}
          </div>
        </div>
      </CardHeader>

      <CardContent className="pb-3">
        <p className="text-muted-foreground line-clamp-3">
          {announcement.content}
        </p>
      </CardContent>

      <CardFooter className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-3 border-t">
        <div className="flex flex-col gap-1 text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <Calendar className="h-3 w-3" />
            <span>{formatDate(announcement.createdAt)}</span>
          </div>
          <div className="flex items-center gap-2">
            <User className="h-3 w-3" />
            <span className="capitalize">Posted by {announcement.createdBy}</span>
          </div>
          {announcement.views !== undefined && (
            <div className="flex items-center gap-2">
              <Eye className="h-3 w-3" />
              <span>{announcement.views} views</span>
            </div>
          )}
        </div>

        <div className="flex gap-2 w-full sm:w-auto">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onView(announcement.id)}
            className="flex-1 sm:flex-none"
          >
            <Eye className="h-4 w-4 mr-2" />
            View
          </Button>
          
          {showActions && announcement.status === "pending" && (
            <>
              <Button
                variant="default"
                size="sm"
                onClick={() => onApprove?.(announcement.id)}
                className="flex-1 sm:flex-none"
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                Approve
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => onReject?.(announcement.id)}
                className="flex-1 sm:flex-none"
              >
                <AlertCircle className="h-4 w-4 mr-2" />
                Reject
              </Button>
            </>
          )}
        </div>
      </CardFooter>
    </Card>
  );
};
