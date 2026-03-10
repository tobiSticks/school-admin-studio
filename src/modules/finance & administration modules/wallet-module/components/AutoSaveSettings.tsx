import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Settings, Info } from "lucide-react";

export const AutoSaveSettings = () => {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-medium flex items-center gap-2">
          <Settings className="h-5 w-5 text-primary" />
          Auto-Save Settings
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center justify-center py-6 text-center space-y-3">
          <div className="p-3 rounded-full bg-muted">
            <Info className="h-6 w-6 text-muted-foreground" />
          </div>
          <div>
            <p className="font-medium">Auto-Save Coming Soon</p>
            <p className="text-sm text-muted-foreground">
              Automatic recurring savings will be available in a future update. 
              For now, you can manually contribute to your savings goals.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
