import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/currency";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend, LineChart, Line } from "recharts";
import { TrendingUp, TrendingDown, Minus, Loader2, History } from "lucide-react";

interface MonthlyTotal {
  month: number;
  year: number;
  label: string;
  total_gross: number;
  total_deductions: number;
  total_net: number;
  staff_count: number;
}

interface PayrollHistoryProps {
  schoolId: string | null;
  currentMonth: number;
  currentYear: number;
  onSelectMonth: (month: number, year: number) => void;
}

const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default function PayrollHistory({ schoolId, currentMonth, currentYear, onSelectMonth }: PayrollHistoryProps) {
  const [historyData, setHistoryData] = useState<MonthlyTotal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (schoolId) fetchHistory();
  }, [schoolId]);

  const fetchHistory = async () => {
    if (!schoolId) return;
    setLoading(true);
    try {
      // Fetch all payroll records for this school, grouped by month/year
      const { data, error } = await supabase
        .from("payroll_records")
        .select("month, year, gross_salary, total_deductions, net_salary")
        .eq("school_id", schoolId)
        .order("year", { ascending: true })
        .order("month", { ascending: true });

      if (error) throw error;

      // Group by month/year
      const grouped = new Map<string, MonthlyTotal>();
      for (const row of data || []) {
        const key = `${row.year}-${row.month}`;
        if (!grouped.has(key)) {
          grouped.set(key, {
            month: row.month,
            year: row.year,
            label: `${MONTH_SHORT[row.month - 1]} ${row.year}`,
            total_gross: 0,
            total_deductions: 0,
            total_net: 0,
            staff_count: 0,
          });
        }
        const entry = grouped.get(key)!;
        entry.total_gross += Number(row.gross_salary);
        entry.total_deductions += Number(row.total_deductions);
        entry.total_net += Number(row.net_salary);
        entry.staff_count += 1;
      }

      // Sort and take last 12 months
      const sorted = Array.from(grouped.values())
        .sort((a, b) => a.year !== b.year ? a.year - b.year : a.month - b.month)
        .slice(-12);

      setHistoryData(sorted);
    } catch (err) {
      console.error("Error loading history:", err);
    } finally {
      setLoading(false);
    }
  };

  const getChangeIndicator = (current: number, previous: number | undefined) => {
    if (previous === undefined || previous === 0) return null;
    const pctChange = ((current - previous) / previous) * 100;
    if (Math.abs(pctChange) < 0.5) return <span className="text-muted-foreground flex items-center gap-0.5 text-xs"><Minus className="h-3 w-3" /> 0%</span>;
    if (pctChange > 0) return <span className="text-emerald-500 flex items-center gap-0.5 text-xs"><TrendingUp className="h-3 w-3" /> +{pctChange.toFixed(1)}%</span>;
    return <span className="text-destructive flex items-center gap-0.5 text-xs"><TrendingDown className="h-3 w-3" /> {pctChange.toFixed(1)}%</span>;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 text-muted-foreground">
        <Loader2 className="h-6 w-6 animate-spin mr-2" /> Loading history...
      </div>
    );
  }

  if (historyData.length === 0) {
    return (
      <Card className="border-border/50">
        <CardContent className="py-12 text-center text-muted-foreground">
          <History className="h-8 w-8 mx-auto mb-2 opacity-50" />
          No payroll history available yet. Generate payroll for at least one month to see trends.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Trend Chart */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-primary" /> Payroll Trends
          </CardTitle>
          <CardDescription>Gross, Deductions & Net salary over time</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={historyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="label" fontSize={11} tick={{ fill: "hsl(var(--muted-foreground))" }} />
              <YAxis fontSize={10} tick={{ fill: "hsl(var(--muted-foreground))" }} tickFormatter={v => `${(v / 1000000).toFixed(1)}M`} />
              <RechartsTooltip
                contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: 12 }}
                formatter={(value: number) => formatCurrency(value)}
              />
              <Legend />
              <Line type="monotone" dataKey="total_gross" stroke="hsl(var(--primary))" strokeWidth={2} name="Gross" dot={{ r: 3 }} />
              <Line type="monotone" dataKey="total_deductions" stroke="hsl(var(--destructive))" strokeWidth={2} name="Deductions" dot={{ r: 3 }} />
              <Line type="monotone" dataKey="total_net" stroke="#10b981" strokeWidth={2.5} name="Net" dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Bar chart */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="text-base">Monthly Comparison</CardTitle>
          <CardDescription>Click a month to view its payroll sheet</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={historyData} onClick={(e) => {
              if (e?.activePayload?.[0]?.payload) {
                const p = e.activePayload[0].payload as MonthlyTotal;
                onSelectMonth(p.month, p.year);
              }
            }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="label" fontSize={11} tick={{ fill: "hsl(var(--muted-foreground))" }} />
              <YAxis fontSize={10} tick={{ fill: "hsl(var(--muted-foreground))" }} tickFormatter={v => `${(v / 1000000).toFixed(1)}M`} />
              <RechartsTooltip
                contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: 12 }}
                formatter={(value: number) => formatCurrency(value)}
              />
              <Bar dataKey="total_net" fill="#10b981" radius={[4, 4, 0, 0]} name="Net Salary" cursor="pointer" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Monthly summary table */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="text-base">Monthly Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {[...historyData].reverse().map((entry, idx) => {
              const prevEntry = [...historyData].reverse()[idx + 1];
              const isCurrent = entry.month === currentMonth && entry.year === currentYear;
              return (
                <button
                  key={`${entry.year}-${entry.month}`}
                  onClick={() => onSelectMonth(entry.month, entry.year)}
                  className={`w-full flex items-center justify-between p-3 rounded-lg text-left hover:bg-muted/50 transition-colors ${isCurrent ? "bg-primary/5 border border-primary/20" : "border border-border/30"}`}
                >
                  <div className="flex items-center gap-3">
                    <div>
                      <p className="font-medium text-sm">{entry.label}</p>
                      <p className="text-xs text-muted-foreground">{entry.staff_count} staff</p>
                    </div>
                    {isCurrent && <Badge variant="outline" className="text-[10px]">Current</Badge>}
                  </div>
                  <div className="text-right flex items-center gap-4">
                    <div>
                      <p className="font-semibold text-sm text-emerald-600">{formatCurrency(entry.total_net)}</p>
                      <p className="text-[10px] text-muted-foreground">Gross: {formatCurrency(entry.total_gross)}</p>
                    </div>
                    {getChangeIndicator(entry.total_net, prevEntry?.total_net)}
                  </div>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
