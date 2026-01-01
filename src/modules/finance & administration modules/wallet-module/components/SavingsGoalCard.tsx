import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Target, Calendar, Repeat, Plus } from "lucide-react";
import { SavingsGoal } from "../types";
import { formatNaira, calculateProgress, getDaysRemaining, getGoalStatusColor } from "../lib/utils";

interface SavingsGoalCardProps {
  goal: SavingsGoal;
  onContribute: (goalId: string) => void;
}

export const SavingsGoalCard = ({ goal, onContribute }: SavingsGoalCardProps) => {
  const progress = calculateProgress(goal.currentAmount, goal.targetAmount);
  const daysRemaining = getDaysRemaining(goal.deadline);
  const amountRemaining = goal.targetAmount - goal.currentAmount;

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-primary/10">
              <Target className="h-4 w-4 text-primary" />
            </div>
            <div>
              <CardTitle className="text-base font-medium">{goal.name}</CardTitle>
              <p className="text-xs text-muted-foreground">{goal.childName} • {goal.childClass}</p>
            </div>
          </div>
          <Badge className={getGoalStatusColor(goal.status)}>
            {goal.status}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <div className="flex justify-between text-sm mb-1">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-medium">{progress}%</span>
          </div>
          <Progress value={progress} className="h-2" />
          <div className="flex justify-between text-xs text-muted-foreground mt-1">
            <span>{formatNaira(goal.currentAmount)}</span>
            <span>{formatNaira(goal.targetAmount)}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Days Left</p>
              <p className="font-medium">{daysRemaining} days</p>
            </div>
          </div>
          {goal.autoDebit && (
            <div className="flex items-center gap-2">
              <Repeat className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Auto-Save</p>
                <p className="font-medium">{formatNaira(goal.autoDebitAmount || 0)}/{goal.autoDebitFrequency}</p>
              </div>
            </div>
          )}
        </div>

        {goal.status === 'active' && amountRemaining > 0 && (
          <div className="flex items-center justify-between pt-2 border-t">
            <p className="text-sm">
              <span className="text-muted-foreground">Remaining:</span>{' '}
              <span className="font-semibold">{formatNaira(amountRemaining)}</span>
            </p>
            <Button size="sm" onClick={() => onContribute(goal.id)} className="gap-1">
              <Plus className="h-3 w-3" />
              Add Funds
            </Button>
          </div>
        )}

        {goal.status === 'completed' && (
          <div className="flex items-center justify-center py-2 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <p className="text-sm text-green-700 dark:text-green-400 font-medium">
              🎉 Goal Completed!
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
