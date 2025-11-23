import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Circle, Clock } from "lucide-react";
import type { Stop } from "@shared/schema";

interface RouteTimelineProps {
  stops: Stop[];
  currentStopIndex?: number;
  className?: string;
}

export function RouteTimeline({ stops, currentStopIndex = 0, className }: RouteTimelineProps) {
  const sortedStops = [...stops].sort((a, b) => a.order - b.order);

  const getStopStatus = (index: number) => {
    if (index < currentStopIndex) return "completed";
    if (index === currentStopIndex) return "current";
    return "upcoming";
  };

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Route Timeline
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {sortedStops.map((stop, index) => {
            const status = getStopStatus(index);
            
            return (
              <div key={stop.id} className="flex gap-3" data-testid={`stop-${stop.id}`}>
                <div className="flex flex-col items-center">
                  {status === "completed" ? (
                    <CheckCircle2 className="h-6 w-6 text-status-online" />
                  ) : status === "current" ? (
                    <div className="relative">
                      <Circle className="h-6 w-6 text-primary fill-primary" />
                      <div className="absolute inset-0 animate-ping">
                        <Circle className="h-6 w-6 text-primary opacity-75" />
                      </div>
                    </div>
                  ) : (
                    <Circle className="h-6 w-6 text-muted-foreground" />
                  )}
                  {index < sortedStops.length - 1 && (
                    <div className={`w-0.5 h-12 ${
                      status === "completed" ? "bg-status-online" : "bg-border"
                    }`} />
                  )}
                </div>
                <div className="flex-1 pb-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-medium" data-testid={`text-stop-name-${stop.id}`}>
                      {stop.name}
                    </div>
                    <Badge variant={status === "current" ? "default" : "secondary"} className="text-xs">
                      {stop.scheduledTime}
                    </Badge>
                  </div>
                  {status === "current" && (
                    <div className="text-sm text-muted-foreground mt-1">
                      Current location
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
