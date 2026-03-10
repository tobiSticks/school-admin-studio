import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, GraduationCap, AlertCircle, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatNaira } from "../lib/utils";

interface ChildrenOverviewProps {
  onPayFees: () => void;
}

// Mock children - in production this links to enrolled_students via parent user
const mockChildren = [
  { id: 'c1', name: 'Adaeze Okonkwo', class: 'JSS 2A', admissionNumber: 'STU-2023-001', termFee: 185000, outstandingBalance: 35000 },
  { id: 'c2', name: 'Chinedu Okonkwo', class: 'SS 1B', admissionNumber: 'STU-2021-045', termFee: 225000, outstandingBalance: 0 },
  { id: 'c3', name: 'Ngozi Okonkwo', class: 'Primary 4', admissionNumber: 'STU-2024-112', termFee: 125000, outstandingBalance: 125000 },
];

export const ChildrenOverview = ({ onPayFees }: ChildrenOverviewProps) => {
  const totalFees = mockChildren.reduce((sum, c) => sum + c.termFee, 0);
  const totalOutstanding = mockChildren.reduce((sum, c) => sum + c.outstandingBalance, 0);

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-medium flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            My Children
          </CardTitle>
          {totalOutstanding > 0 && (
            <Button size="sm" onClick={onPayFees}>Pay Fees</Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {mockChildren.map((child) => (
          <div 
            key={child.id}
            className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/30 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-primary/10">
                <GraduationCap className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="font-medium">{child.name}</p>
                <p className="text-xs text-muted-foreground">{child.class} • {child.admissionNumber}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium">{formatNaira(child.termFee)}</p>
              {child.outstandingBalance > 0 ? (
                <Badge variant="destructive" className="text-xs gap-1">
                  <AlertCircle className="h-3 w-3" />
                  {formatNaira(child.outstandingBalance)} due
                </Badge>
              ) : (
                <Badge variant="secondary" className="text-xs gap-1 bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                  <CheckCircle className="h-3 w-3" />
                  Paid
                </Badge>
              )}
            </div>
          </div>
        ))}

        <div className="pt-3 border-t flex justify-between text-sm">
          <div>
            <p className="text-muted-foreground">Total Fees</p>
            <p className="font-semibold">{formatNaira(totalFees)}</p>
          </div>
          <div className="text-right">
            <p className="text-muted-foreground">Outstanding</p>
            <p className={`font-semibold ${totalOutstanding > 0 ? 'text-destructive' : 'text-green-600'}`}>
              {formatNaira(totalOutstanding)}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
