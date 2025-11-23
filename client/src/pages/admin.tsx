import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { useWebSocket } from "@/hooks/use-websocket";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { BusMap } from "@/components/map/bus-map";
import { BusStatusCard } from "@/components/bus/bus-status-card";
import { NotificationPanel } from "@/components/notifications/notification-panel";
import { ThemeToggle } from "@/components/theme-toggle";
import { Truck, MapPin, TrendingUp, AlertTriangle, ArrowLeft, Plus } from "lucide-react";
import type { Bus, BusLocation, Notification, BusWithDetails } from "@shared/schema";
import emptyBusImage from "@assets/generated_images/Empty_buses_illustration_4a4da61e.png";

export default function AdminDashboard() {
  const [selectedBusId, setSelectedBusId] = useState<string | null>(null);
  const { isConnected } = useWebSocket();

  const { data: buses = [], isLoading: busesLoading } = useQuery<BusWithDetails[]>({
    queryKey: ["/api/buses"],
    refetchInterval: 10000,
  });

  const { data: busLocations = [], isLoading: locationsLoading } = useQuery<BusLocation[]>({
    queryKey: ["/api/bus-locations"],
    refetchInterval: 5000,
  });

  const { data: notifications = [], isLoading: notificationsLoading } = useQuery<Notification[]>({
    queryKey: ["/api/notifications"],
  });

  const activeBuses = buses.filter((b) => b.status === "active").length;
  const totalRoutes = new Set(buses.map((b) => b.routeId).filter(Boolean)).size;
  const onTimeRate = 94;
  const activeAlerts = notifications.filter((n) => n.priority === "high" && !n.read).length;

  const selectedBus = selectedBusId
    ? buses.find((b) => b.id === selectedBusId)
    : null;
  const selectedLocation = selectedBusId
    ? busLocations.find((l) => l.busId === selectedBusId)
    : null;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b sticky top-0 bg-background z-10">
        <div className="flex h-16 items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="icon" data-testid="button-back-home">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div className="flex items-center gap-2">
              <Truck className="h-6 w-6 text-primary" />
              <span className="text-xl font-bold">Admin Dashboard</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" data-testid="button-add-bus">
              <Plus className="h-4 w-4 mr-2" />
              Add Bus
            </Button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-6 py-6">
        <div className="grid gap-6 md:grid-cols-4 mb-6">
          <Card className="hover-elevate">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Buses</CardTitle>
              <Truck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {busesLoading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <div className="text-2xl font-bold" data-testid="text-total-buses">
                  {buses.length}
                </div>
              )}
              <p className="text-xs text-muted-foreground mt-1">
                {activeBuses} currently active
              </p>
            </CardContent>
          </Card>

          <Card className="hover-elevate">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Routes</CardTitle>
              <MapPin className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-active-routes">
                {totalRoutes}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Across {buses.length} buses
              </p>
            </CardContent>
          </Card>

          <Card className="hover-elevate">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">On-Time Rate</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-ontime-rate">
                {onTimeRate}%
              </div>
              <p className="text-xs text-status-online mt-1">
                +2% from last week
              </p>
            </CardContent>
          </Card>

          <Card className="hover-elevate">
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Alerts</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-active-alerts">
                {activeAlerts}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Requires attention
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Live Map</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {busesLoading || locationsLoading ? (
                  <Skeleton className="h-[500px] w-full" />
                ) : busLocations.length === 0 ? (
                  <div className="h-[500px] flex flex-col items-center justify-center p-8">
                    <img
                      src={emptyBusImage}
                      alt="No active buses"
                      className="w-64 h-64 mb-4 opacity-50"
                    />
                    <p className="text-muted-foreground text-center">
                      No buses currently active
                    </p>
                  </div>
                ) : (
                  <BusMap
                    buses={buses}
                    busLocations={busLocations}
                    selectedBusId={selectedBusId}
                    onBusClick={setSelectedBusId}
                    className="h-[500px] rounded-b-md"
                  />
                )}
              </CardContent>
            </Card>

            {selectedBus && (
              <BusStatusCard
                bus={selectedBus}
                location={selectedLocation}
                eta="5 min"
              />
            )}
          </div>

          <div className="space-y-6">
            <NotificationPanel
              notifications={notifications}
              onDismiss={(id) => console.log("Dismiss", id)}
              onClearAll={() => console.log("Clear all")}
            />

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm">
                  {buses.slice(0, 5).map((bus) => (
                    <div
                      key={bus.id}
                      className="flex items-center justify-between border-b pb-2 last:border-0"
                    >
                      <div>
                        <div className="font-medium">Bus {bus.number}</div>
                        <div className="text-xs text-muted-foreground">
                          {bus.status}
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedBusId(bus.id)}
                        data-testid={`button-view-bus-${bus.id}`}
                      >
                        View
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
