import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { useWebSocket } from "@/hooks/use-websocket";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BusMap } from "@/components/map/bus-map";
import { BusStatusCard } from "@/components/bus/bus-status-card";
import { RouteTimeline } from "@/components/route/route-timeline";
import { NotificationPanel } from "@/components/notifications/notification-panel";
import { ThemeToggle } from "@/components/theme-toggle";
import { ArrowLeft, MapPin, Bell, Settings, Users } from "lucide-react";
import type { BusWithDetails, BusLocation, Notification, RouteWithStops, Parent } from "@shared/schema";

export default function ParentView() {
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [reminderMinutes, setReminderMinutes] = useState(10);
  const { isConnected } = useWebSocket();

  const { data: parent, isLoading: parentLoading } = useQuery<Parent>({
    queryKey: ["/api/parent/me"],
  });

  const { data: bus, isLoading: busLoading } = useQuery<BusWithDetails>({
    queryKey: ["/api/buses", parent?.busId],
    enabled: !!parent?.busId,
  });

  const { data: busLocation, isLoading: locationLoading } = useQuery<BusLocation>({
    queryKey: ["/api/bus-locations", parent?.busId],
    enabled: !!parent?.busId,
    refetchInterval: 5000,
  });

  const { data: route, isLoading: routeLoading } = useQuery<RouteWithStops>({
    queryKey: ["/api/routes", bus?.routeId],
    enabled: !!bus?.routeId,
  });

  const { data: notifications = [], isLoading: notificationsLoading } = useQuery<Notification[]>({
    queryKey: ["/api/notifications/parent", parent?.id],
    enabled: !!parent?.id,
  });

  const isLoading = parentLoading || busLoading || locationLoading || routeLoading;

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
              <Users className="h-6 w-6 text-primary" />
              <span className="text-xl font-bold">Parent Portal</span>
            </div>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 max-w-7xl">
        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        ) : !parent?.busId ? (
          <Card className="max-w-2xl mx-auto mt-8">
            <CardHeader>
              <CardTitle>Welcome to Parent Portal</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                No bus assigned yet. Please contact your school administrator to set up bus tracking for your child.
              </p>
            </CardContent>
          </Card>
        ) : (
          <Tabs defaultValue="map" className="w-full">
            <TabsList className="grid w-full max-w-md mx-auto grid-cols-3">
              <TabsTrigger value="map" data-testid="tab-map">
                <MapPin className="h-4 w-4 mr-2" />
                Map
              </TabsTrigger>
              <TabsTrigger value="notifications" data-testid="tab-notifications">
                <Bell className="h-4 w-4 mr-2" />
                Alerts
              </TabsTrigger>
              <TabsTrigger value="settings" data-testid="tab-settings">
                <Settings className="h-4 w-4 mr-2" />
                Settings
              </TabsTrigger>
            </TabsList>

            <TabsContent value="map" className="mt-6">
              <div className="grid gap-6 lg:grid-cols-3">
                <div className="lg:col-span-2 space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Live Bus Location</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                      {bus && busLocation ? (
                        <BusMap
                          buses={[bus]}
                          busLocations={[busLocation]}
                          stops={route?.stops}
                          selectedBusId={bus.id}
                          className="h-[500px] rounded-b-md"
                        />
                      ) : (
                        <div className="h-[500px] flex items-center justify-center text-muted-foreground">
                          Bus location not available
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {bus && (
                    <BusStatusCard
                      bus={bus}
                      location={busLocation}
                      eta="8 min"
                    />
                  )}
                </div>

                <div className="space-y-6">
                  {parent && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Student Info</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        <div>
                          <div className="text-sm text-muted-foreground">Student Name</div>
                          <div className="font-medium" data-testid="text-student-name">
                            {parent.studentName}
                          </div>
                        </div>
                        <div>
                          <div className="text-sm text-muted-foreground">Parent</div>
                          <div className="font-medium">{parent.name}</div>
                        </div>
                        {bus && (
                          <div>
                            <div className="text-sm text-muted-foreground">Bus Number</div>
                            <div className="font-medium">Bus {bus.number}</div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  )}

                  {route && (
                    <RouteTimeline
                      stops={route.stops}
                      currentStopIndex={2}
                    />
                  )}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="notifications" className="mt-6">
              <div className="max-w-2xl mx-auto">
                <NotificationPanel
                  notifications={notifications}
                  onDismiss={(id) => console.log("Dismiss", id)}
                  onClearAll={() => console.log("Clear all")}
                />
              </div>
            </TabsContent>

            <TabsContent value="settings" className="mt-6">
              <Card className="max-w-2xl mx-auto">
                <CardHeader>
                  <CardTitle>Notification Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="notifications">Proximity Alerts</Label>
                      <div className="text-sm text-muted-foreground">
                        Receive alerts when bus is approaching
                      </div>
                    </div>
                    <Switch
                      id="notifications"
                      checked={reminderEnabled}
                      onCheckedChange={setReminderEnabled}
                      data-testid="switch-notifications"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="reminder-time">Alert Time (minutes before arrival)</Label>
                    <Input
                      id="reminder-time"
                      type="number"
                      value={reminderMinutes}
                      onChange={(e) => setReminderMinutes(parseInt(e.target.value) || 10)}
                      min={1}
                      max={30}
                      disabled={!reminderEnabled}
                      data-testid="input-reminder-minutes"
                    />
                    <p className="text-sm text-muted-foreground">
                      Get notified {reminderMinutes} minutes before the bus arrives at your stop
                    </p>
                  </div>

                  <Button className="w-full" data-testid="button-save-settings">
                    Save Preferences
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        )}
      </main>
    </div>
  );
}
