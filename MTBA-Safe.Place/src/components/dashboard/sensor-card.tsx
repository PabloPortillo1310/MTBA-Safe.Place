import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useUI } from "@/context/ui-context";

interface SensorCardProps {
  icon: ReactNode;
  title: string;
  value: number | string;
  unit?: string;
  trend?: { value: string; positive: boolean };
  className?: string;
  valueClassName?: string;
}

export default function SensorCard({ icon, title, value, unit, trend, className, valueClassName }: SensorCardProps) {
  const { language } = useUI();

  return (
    <Card className={cn("bg-card border-border/50 transition-all hover:bg-muted/10", className)}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <div className="p-2 rounded-lg bg-background/50 border border-border/50">
          {icon}
        </div>
      </CardHeader>
      <CardContent>
        <div className={cn("text-4xl font-bold tracking-tight", valueClassName)}>
          {typeof value === 'number' ? value.toLocaleString(language === 'es' ? 'es-ES' : 'en-US', { minimumFractionDigits: 0, maximumFractionDigits: 1 }) : value}
        </div>
        <div className="flex items-center gap-2 mt-2">
          {unit && <p className="text-sm text-muted-foreground">{unit}</p>}
          {trend && (
            <p className={cn("text-xs font-semibold", trend.positive ? "text-accent" : "text-destructive")}>
              {trend.positive ? '↑' : '↓'} {trend.value}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
