import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Gauge, Clock, User } from "lucide-react";
import type { BusWithDetails, BusLocation } from "@shared/schema";

interface BusStatusCardProps {
  bus: BusWithDetails;
  location?: BusLocation | null;
  eta?: string;
  className?: string;
}

export function BusStatusCard({ bus, location, eta, className }: BusStatusCardProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-status-online";
      case "stopped":
        return "bg-status-away";
      case "inactive":
        return "bg-status-offline";
      default:
        return "bg-status-offline";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "active":
        return "Active";
      case "stopped":
        return "Stopped";
      case "inactive":
        return "Inactive";
      default:
        return "Unknown";
    }
  };

  return (
    <Card className={className} data-testid={`card-bus-${bus.id}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl">Bus {bus.number}</CardTitle>
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${getStatusColor(bus.status)} animate-pulse`} />
            <Badge variant="secondary" data-testid={`badge-status-${bus.status}`}>
              {getStatusLabel(bus.status)}
            </Badge>
          </div>
        </div>
        {bus.route && (
          <p className="text-sm text-muted-foreground">{bus.route.name}</p>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {location && (
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Gauge className="h-4 w-4 text-muted-foreground" />
              <div>
                <div className="text-2xl font-bold" data-testid={`text-speed-${bus.id}`}>
                  {location.speed.toFixed(0)}
                </div>
                <div className="text-xs text-muted-foreground">mph</div>
              </div>
            </div>
            {eta && (
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <div>
                  <div className="text-2xl font-bold" data-testid={`text-eta-${bus.id}`}>
                    {eta}
                  </div>
                  <div className="text-xs text-muted-foreground">ETA</div>
                </div>
              </div>
            )}
          </div>
        )}

        {bus.driver && (
          <div className="flex items-center gap-3 pt-3 border-t">
            <Avatar className="h-12 w-12">
              <AvatarImage src={bus.driver.photo || undefined} alt={bus.driver.name} />
              <AvatarFallback>
                <User className="h-6 w-6" />
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="font-medium" data-testid={`text-driver-${bus.id}`}>
                {bus.driver.name}
              </div>
              <div className="text-sm text-muted-foreground">
                {bus.driver.phone}
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
