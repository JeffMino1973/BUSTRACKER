import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Gauge } from "lucide-react";

interface SpeedMonitorProps {
  currentSpeed: number;
  speedLimit?: number;
  className?: string;
}

export function SpeedMonitor({ currentSpeed, speedLimit = 35, className }: SpeedMonitorProps) {
  const percentage = Math.min((currentSpeed / speedLimit) * 100, 100);
  const isOverLimit = currentSpeed > speedLimit;

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Gauge className="h-5 w-5" />
          Speed Monitor
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="relative w-40 h-40 mx-auto">
          <svg className="w-full h-full -rotate-90">
            <circle
              cx="80"
              cy="80"
              r="70"
              fill="none"
              stroke="hsl(var(--muted))"
              strokeWidth="12"
            />
            <circle
              cx="80"
              cy="80"
              r="70"
              fill="none"
              stroke={isOverLimit ? "hsl(var(--destructive))" : "hsl(var(--primary))"}
              strokeWidth="12"
              strokeDasharray={`${(percentage / 100) * 440} 440`}
              strokeLinecap="round"
              className="transition-all duration-500"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="text-4xl font-bold" data-testid="text-current-speed">
              {currentSpeed.toFixed(0)}
            </div>
            <div className="text-sm text-muted-foreground">mph</div>
          </div>
        </div>

        <div className="text-center text-sm text-muted-foreground">
          Speed Limit: {speedLimit} mph
        </div>

        {isOverLimit && (
          <div className="text-center text-sm text-destructive font-medium">
            ⚠️ Exceeding speed limit
          </div>
        )}
      </CardContent>
    </Card>
  );
}
