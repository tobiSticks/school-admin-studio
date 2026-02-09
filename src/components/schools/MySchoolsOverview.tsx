import { useActiveSchool } from "@/contexts/ActiveSchoolContext";
import { Building2, Check, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CreateSchoolDialog } from "@/components/schools/CreateSchoolDialog";

const statusColors: Record<string, string> = {
  active: "bg-green-500/15 text-green-700 dark:text-green-400",
  trial: "bg-yellow-500/15 text-yellow-700 dark:text-yellow-400",
  suspended: "bg-red-500/15 text-red-700 dark:text-red-400",
  cancelled: "bg-muted text-muted-foreground",
};

export function MySchoolsOverview() {
  const { schools, activeSchool, switchSchool, isLoading } = useActiveSchool();

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">My Schools</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Loading schools...</p>
        </CardContent>
      </Card>
    );
  }

  if (schools.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">My Schools</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">No schools assigned to your account.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Multi-Schools Management</h1>
          <p className="text-muted-foreground">Manage and switch between your school branches</p>
        </div>
        <CreateSchoolDialog />
      </div>


      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {schools.map((school) => {
          const isActive = school.school_id === activeSchool?.school_id;
          return (
            <Card
              key={school.school_id}
              className={cn(
                "transition-all cursor-pointer hover:shadow-md",
                isActive && "ring-2 ring-primary"
              )}
              onClick={() => switchSchool(school.school_id)}
            >
              <CardContent className="p-5">
                <div className="flex items-start gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 shrink-0">
                    {school.school_logo ? (
                      <img src={school.school_logo} alt="" className="h-8 w-8 rounded object-cover" />
                    ) : (
                      <Building2 className="h-6 w-6 text-primary" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold truncate">{school.school_name}</h3>
                      {isActive && <Check className="h-4 w-4 text-primary shrink-0" />}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">/{school.school_slug}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant="secondary" className={cn("text-xs", statusColors[school.subscription_status])}>
                        {school.subscription_status}
                      </Badge>
                      <span className="text-xs text-muted-foreground capitalize">{school.role}</span>
                      {school.is_admin && (
                        <Badge variant="outline" className="text-xs">Admin</Badge>
                      )}
                    </div>
                  </div>
                </div>
                {isActive ? (
                  <p className="text-xs text-primary font-medium mt-3">Currently active</p>
                ) : (
                  <Button variant="ghost" size="sm" className="mt-3 h-7 text-xs w-full">
                    Switch to this school <ArrowRight className="h-3 w-3 ml-1" />
                  </Button>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
