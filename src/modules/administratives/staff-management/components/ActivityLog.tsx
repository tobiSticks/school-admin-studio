import { useState, useEffect } from "react";
import { Clock, User, Search, Activity } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface ActivityItem {
  id: string;
  user_name: string;
  action: string;
  action_category: string;
  performed_at: string;
  portal: string | null;
  page_url: string | null;
  details: any;
}

export default function ActivityLog() {
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    fetchActivities();
  }, []);

  const fetchActivities = async () => {
    try {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) return;

      const { data: sid } = await supabase.rpc('get_user_school_id', { _user_id: userData.user.id });
      if (!sid) return;

      const { data, error } = await supabase
        .from('user_activity_logs')
        .select('id, user_name, action, action_category, performed_at, portal, page_url, details')
        .eq('school_id', sid)
        .order('performed_at', { ascending: false })
        .limit(100);

      if (error) throw error;
      setActivities(data || []);
    } catch (err: any) {
      toast({ title: "Error loading activities", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const filtered = activities.filter(a => {
    const q = searchQuery.toLowerCase();
    return a.user_name.toLowerCase().includes(q) || a.action.toLowerCase().includes(q) || (a.action_category || '').toLowerCase().includes(q);
  });

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case 'auth': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
      case 'navigation': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
      case 'crud': return 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center py-12"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input type="text" placeholder="Search activities by staff name or action..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10 h-12" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Activity className="h-5 w-5" />Staff Activity Timeline</CardTitle>
        </CardHeader>
        <CardContent>
          {filtered.length === 0 ? (
            <div className="text-center py-12"><Clock className="h-12 w-12 mx-auto text-muted-foreground mb-4" /><p className="text-muted-foreground">No activities found.</p></div>
          ) : (
            <div className="space-y-4">
              {filtered.map((a) => (
                <div key={a.id} className="flex gap-4 pb-4 border-b last:border-b-0 last:pb-0">
                  <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${getCategoryColor(a.action_category)}`}>
                    <Activity className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <div>
                        <p className="font-semibold">{a.action}</p>
                        <p className="text-sm text-muted-foreground flex items-center gap-2">
                          <User className="h-3 w-3" />{a.user_name}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <Badge variant="outline" className="text-xs">{a.action_category}</Badge>
                        <Badge variant="outline" className="flex-shrink-0 text-xs">
                          <Clock className="h-3 w-3 mr-1" />{new Date(a.performed_at).toLocaleString()}
                        </Badge>
                      </div>
                    </div>
                    {a.portal && <p className="text-xs text-muted-foreground">Portal: {a.portal}</p>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
