/**
 * StaffFooter Component
 * 
 * Purpose: Display staff members who worked on the module with their roles and timestamps
 * Shows developer comments for each section of the application
 * Located at the bottom of the page as a footer section
 */

import { Users, MessageSquare, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface StaffMember {
  staff_name: string;
  role: string;
  timestamp: string;
}

interface DevComment {
  comment: string;
  section: string;
}

interface StaffFooterProps {
  staff: StaffMember[];
  comments: DevComment[];
}

const StaffFooter = ({ staff, comments }: StaffFooterProps) => {
  return (
    <footer className="mt-12 pb-8">
      <Card style={{ boxShadow: 'var(--shadow-card)' }}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            <Users className="text-primary" />
            Development Team & Documentation
          </CardTitle>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Staff Working on Module Section */}
          <div>
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <Clock className="h-4 w-4 text-secondary" />
              Staff Working on Module
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {staff.map((member, index) => (
                <div 
                  key={index} 
                  className="bg-gradient-to-r from-primary/5 to-secondary/5 rounded-lg p-4 border border-border hover:border-primary/30 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-semibold text-lg">{member.staff_name}</p>
                      <Badge variant="secondary" className="mt-2">
                        {member.role}
                      </Badge>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground">Last Activity</p>
                      <p className="text-sm font-mono mt-1">{member.timestamp}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <Separator />

          {/* Developer Comments Section */}
          <div>
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-accent" />
              Developer Comments
            </h3>
            <div className="space-y-3">
              {comments.map((comment, index) => (
                <div 
                  key={index} 
                  className="bg-muted/50 rounded-lg p-4 border-l-4 border-accent"
                >
                  <p className="font-medium text-sm text-accent mb-1">{comment.section}</p>
                  <p className="text-sm text-muted-foreground">{comment.comment}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Footer Note */}
          <Separator />
          <div className="text-center text-xs text-muted-foreground">
            <p>Academic Calendar System v1.0 | Built with React.js, TypeScript, and Tailwind CSS</p>
            <p className="mt-1">© 2025 Nigerian University System | All timestamps in WAT (West Africa Time)</p>
          </div>
        </CardContent>
      </Card>
    </footer>
  );
};

export default StaffFooter;
