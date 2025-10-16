import { Clock, User, FileEdit, LogIn, Download, Mail, Settings } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Search } from "lucide-react";

interface Activity {
  id: number;
  staffId: number;
  staffName: string;
  action: string;
  description: string;
  timestamp: string;
  type: 'login' | 'edit' | 'download' | 'email' | 'settings';
}

const mockActivities: Activity[] = [
  {
    id: 1,
    staffId: 1,
    staffName: "Dr. Sarah Johnson",
    action: "Profile Updated",
    description: "Updated contact information and work history",
    timestamp: "2025-01-15 09:23:45",
    type: 'edit'
  },
  {
    id: 2,
    staffId: 2,
    staffName: "Prof. Michael Chen",
    action: "Login",
    description: "Logged into the system",
    timestamp: "2025-01-15 08:15:22",
    type: 'login'
  },
  {
    id: 3,
    staffId: 1,
    staffName: "Dr. Sarah Johnson",
    action: "Document Download",
    description: "Downloaded student performance report",
    timestamp: "2025-01-15 07:45:12",
    type: 'download'
  },
  {
    id: 4,
    staffId: 3,
    staffName: "Ms. Emily Rodriguez",
    action: "Email Sent",
    description: "Sent course materials to students",
    timestamp: "2025-01-14 16:30:00",
    type: 'email'
  },
  {
    id: 5,
    staffId: 4,
    staffName: "Mr. David Kumar",
    action: "Settings Changed",
    description: "Updated notification preferences",
    timestamp: "2025-01-14 14:20:33",
    type: 'settings'
  },
  {
    id: 6,
    staffId: 2,
    staffName: "Prof. Michael Chen",
    action: "Profile Updated",
    description: "Added new educational qualification",
    timestamp: "2025-01-14 11:10:18",
    type: 'edit'
  },
  {
    id: 7,
    staffName: "Ms. Emily Rodriguez",
    staffId: 3,
    action: "Login",
    description: "Logged into the system",
    timestamp: "2025-01-14 09:05:47",
    type: 'login'
  }
];

const getActivityIcon = (type: Activity['type']) => {
  switch (type) {
    case 'login':
      return <LogIn className="h-5 w-5" />;
    case 'edit':
      return <FileEdit className="h-5 w-5" />;
    case 'download':
      return <Download className="h-5 w-5" />;
    case 'email':
      return <Mail className="h-5 w-5" />;
    case 'settings':
      return <Settings className="h-5 w-5" />;
  }
};

const getActivityColor = (type: Activity['type']) => {
  switch (type) {
    case 'login':
      return 'bg-success/10 text-success';
    case 'edit':
      return 'bg-primary/10 text-primary';
    case 'download':
      return 'bg-info/10 text-info';
    case 'email':
      return 'bg-warning/10 text-warning';
    case 'settings':
      return 'bg-accent text-accent-foreground';
  }
};

export default function ActivityLog() {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredActivities = mockActivities.filter(activity =>
    activity.staffName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    activity.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
    activity.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Search activities by staff name, action, or description..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 h-12"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Staff Activity Timeline
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredActivities.map((activity) => (
              <div
                key={activity.id}
                className="flex gap-4 pb-4 border-b last:border-b-0 last:pb-0"
              >
                <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${getActivityColor(activity.type)}`}>
                  {getActivityIcon(activity.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <div>
                      <p className="font-semibold">{activity.action}</p>
                      <p className="text-sm text-muted-foreground flex items-center gap-2">
                        <User className="h-3 w-3" />
                        {activity.staffName}
                      </p>
                    </div>
                    <Badge variant="outline" className="flex-shrink-0">
                      <Clock className="h-3 w-3 mr-1" />
                      {activity.timestamp}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{activity.description}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {filteredActivities.length === 0 && (
        <div className="text-center py-12">
          <Clock className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">No activities found matching your search.</p>
        </div>
      )}
    </div>
  );
}
