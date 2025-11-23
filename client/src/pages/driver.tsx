import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { useWebSocket } from "@/hooks/use-websocket";
import { useGeolocation } from "@/hooks/use-geolocation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { SpeedMonitor } from "@/components/bus/speed-monitor";
import { RouteTimeline } from "@/components/route/route-timeline";
import { StudentRoster } from "@/components/attendance/student-roster";
import { ThemeToggle } from "@/components/theme-toggle";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Truck, Play, Square, MapPin, Navigation, Satellite } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { BusWithDetails, BusLocation, RouteWithStops, Driver } from "@shared/schema";

export default function DriverInterface() {
  const [isActive, setIsActive] = useState(false);
  const [currentStopIndex, setCurrentStopIndex] = useState(0);
  const [lastKnownSpeed, setLastKnownSpeed] = useState<number>(0);
  const [lastKnownHeading, setLastKnownHeading] = useState<number>(0);
  const { isConnected } = useWebSocket();
  const { toast } = useToast();
  
  const gps = useGeolocation({
    enableHighAccuracy: true,
    timeout: 10000,
    maximumAge: 0,
  });

  const { data: driver, isLoading: driverLoading } = useQuery<Driver>({
    queryKey: ["/api/driver/me"],
  });

  const { data: bus, isLoading: busLoading } = useQuery<BusWithDetails>({
    queryKey: ["/api/buses/driver", driver?.id],
    enabled: !!driver?.id,
  });

  const { data: busLocation, isLoading: locationLoading } = useQuery<BusLocation>({
    queryKey: ["/api/bus-locations", bus?.id],
    enabled: !!bus?.id,
    refetchInterval: 5000,
  });

  const { data: route, isLoading: routeLoading } = useQuery<RouteWithStops>({
    queryKey: ["/api/routes", bus?.routeId],
    enabled: !!bus?.routeId,
  });

  const isLoading = driverLoading || busLoading || locationLoading || routeLoading;

  const updateLocationMutation = useMutation({
    mutationFn: async (location: { lat: number; lng: number; speed: number; heading: number }) => {
      if (!bus?.id) return;
      return apiRequest("POST", `/api/bus-locations`, {
        busId: bus.id,
        ...location,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bus-locations"] });
      queryClient.invalidateQueries({ queryKey: ["/api/buses"] });
    },
  });

  useEffect(() => {
    if (gps.speed !== null && gps.speed >= 0) {
      setLastKnownSpeed(gps.speed * 2.23694);
    }
    if (gps.heading !== null && gps.heading >= 0) {
      setLastKnownHeading(gps.heading);
    }
  }, [gps.speed, gps.heading]);

  useEffect(() => {
    if (!isActive || !bus?.id || gps.latitude === null || gps.longitude === null) {
      return;
    }

    const sendUpdate = () => {
      if (gps.latitude === null || gps.longitude === null) {
        return;
      }

      const currentSpeed = gps.speed !== null && gps.speed >= 0 
        ? gps.speed * 2.23694 
        : lastKnownSpeed;
      
      const currentHeading = gps.heading !== null && gps.heading >= 0 
        ? gps.heading 
        : lastKnownHeading;

      updateLocationMutation.mutate({
        lat: gps.latitude,
        lng: gps.longitude,
        speed: currentSpeed,
        heading: currentHeading,
      });
    };

    sendUpdate();

    const interval = setInterval(sendUpdate, 5000);

    return () => clearInterval(interval);
  }, [isActive, bus?.id, gps.latitude, gps.longitude, gps.speed, gps.heading, lastKnownSpeed, lastKnownHeading]);

  useEffect(() => {
    if (gps.error) {
      toast({
        title: "GPS Error",
        description: gps.error,
        variant: "destructive",
      });
    }
  }, [gps.error, toast]);

  const handleStartRoute = () => {
    if (gps.latitude === null || gps.longitude === null) {
      toast({
        title: "GPS Not Ready",
        description: "Waiting for GPS signal. Please ensure location services are enabled.",
        variant: "destructive",
      });
      return;
    }
    
    setIsActive(true);
    toast({
      title: "Route Started",
      description: "GPS tracking is now active. Your location is being shared in real-time.",
    });
  };

  const handleStopRoute = () => {
    setIsActive(false);
    toast({
      title: "Route Stopped",
      description: "GPS tracking has been paused.",
    });
  };

  const handleNextStop = () => {
    if (route && currentStopIndex < route.stops.length - 1) {
      setCurrentStopIndex(currentStopIndex + 1);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b sticky top-0 bg-background z-10">
        <div className="flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="icon" data-testid="button-back-home">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div className="flex items-center gap-2">
              <Truck className="h-6 w-6 text-primary" />
              <span className="text-xl font-bold">Driver Interface</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isActive && (
              <Badge variant="default" className="animate-pulse" data-testid="badge-route-active">
                Route Active
              </Badge>
            )}
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 max-w-7xl">
        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        ) : !bus ? (
          <Card className="max-w-2xl mx-auto mt-8">
            <CardHeader>
              <CardTitle>Welcome, {driver?.name || "Driver"}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                No bus assigned yet. Please contact your administrator for route assignment.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            <div className="grid gap-6 md:grid-cols-3">
              <Card className="md:col-span-2">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Bus {bus.number}</CardTitle>
                      {bus.route && (
                        <p className="text-sm text-muted-foreground mt-1">
                          {bus.route.name}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      {!isActive ? (
                        <Button
                          onClick={handleStartRoute}
                          data-testid="button-start-route"
                          className="gap-2"
                        >
                          <Play className="h-4 w-4" />
                          Start Route
                        </Button>
                      ) : (
                        <Button
                          onClick={handleStopRoute}
                          variant="destructive"
                          data-testid="button-stop-route"
                          className="gap-2"
                        >
                          <Square className="h-4 w-4" />
                          End Route
                        </Button>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-accent rounded-md" data-testid="gps-status">
                    <div className="flex items-center gap-2">
                      <Satellite className={`h-5 w-5 ${gps.latitude !== null && gps.longitude !== null ? 'text-green-500' : 'text-muted-foreground'}`} />
                      <span className="text-sm font-medium">
                        {gps.isLoading ? "Acquiring GPS..." : 
                         gps.error ? "GPS Unavailable" :
                         gps.latitude !== null && gps.longitude !== null ? "GPS Active" : "No GPS Signal"}
                      </span>
                    </div>
                    {gps.latitude !== null && gps.longitude !== null && gps.accuracy !== null && (
                      <span className="text-xs text-muted-foreground">
                        Accuracy: {gps.accuracy.toFixed(0)}m
                      </span>
                    )}
                  </div>
                  
                  {busLocation && (
                    <div className="grid grid-cols-3 gap-4">
                      <div className="text-center p-4 bg-accent rounded-md">
                        <div className="text-3xl font-bold" data-testid="text-driver-speed">
                          {busLocation.speed.toFixed(0)}
                        </div>
                        <div className="text-sm text-muted-foreground">mph</div>
                      </div>
                      <div className="text-center p-4 bg-accent rounded-md">
                        <div className="text-3xl font-bold">
                          {route ? currentStopIndex + 1 : 0}/{route?.stops.length || 0}
                        </div>
                        <div className="text-sm text-muted-foreground">Stops</div>
                      </div>
                      <div className="text-center p-4 bg-accent rounded-md">
                        <div className="text-3xl font-bold">{bus.capacity}</div>
                        <div className="text-sm text-muted-foreground">Capacity</div>
                      </div>
                    </div>
                  )}

                  {route && route.stops[currentStopIndex] && (
                    <Card className="border-primary">
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <MapPin className="h-5 w-5 text-primary" />
                            <CardTitle className="text-base">Next Stop</CardTitle>
                          </div>
                          <Badge variant="default">
                            {route.stops[currentStopIndex].scheduledTime}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="text-xl font-bold mb-2" data-testid="text-current-stop">
                          {route.stops[currentStopIndex].name}
                        </div>
                        <Button
                          onClick={handleNextStop}
                          variant="outline"
                          size="sm"
                          disabled={currentStopIndex >= route.stops.length - 1}
                          data-testid="button-next-stop"
                          className="gap-2"
                        >
                          <Navigation className="h-4 w-4" />
                          Mark as Complete
                        </Button>
                      </CardContent>
                    </Card>
                  )}
                </CardContent>
              </Card>

              <div className="space-y-6">
                {busLocation && (
                  <SpeedMonitor currentSpeed={busLocation.speed} speedLimit={35} />
                )}

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Driver Info</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div>
                      <div className="text-sm text-muted-foreground">Name</div>
                      <div className="font-medium">{driver?.name}</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">License</div>
                      <div className="font-medium">{driver?.licenseNumber}</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">Contact</div>
                      <div className="font-medium">{driver?.phone}</div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            {route && (
              <RouteTimeline stops={route.stops} currentStopIndex={currentStopIndex} />
            )}

            {bus && (
              <StudentRoster busId={bus.id} />
            )}
          </div>
        )}
      </main>
    </div>
  );
}
