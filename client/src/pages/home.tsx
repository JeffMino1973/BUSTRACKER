import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Shield, Users, Truck } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <Truck className="h-6 w-6 text-primary" />
            <span className="text-2xl font-bold">SafeBus</span>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="container mx-auto px-4 py-16">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="text-5xl font-bold tracking-tight mb-6">
            School Bus Tracking Made Simple
          </h1>
          <p className="text-xl text-muted-foreground mb-12 max-w-2xl mx-auto">
            Real-time bus tracking for administrators, parents, and drivers. Stay connected with live location updates, speed monitoring, and instant notifications.
          </p>

          <div className="grid md:grid-cols-3 gap-6">
            <Card className="hover-elevate transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-primary/10 rounded-md flex items-center justify-center mb-4 mx-auto">
                  <Shield className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-xl">Admin Dashboard</CardTitle>
                <CardDescription>
                  Manage buses, routes, and monitor the entire fleet in real-time
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/admin">
                  <Button className="w-full" data-testid="button-admin-access">
                    Access Dashboard
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="hover-elevate transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-primary/10 rounded-md flex items-center justify-center mb-4 mx-auto">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-xl">Parent Portal</CardTitle>
                <CardDescription>
                  Track your child's bus with live updates and proximity alerts
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/parent">
                  <Button className="w-full" data-testid="button-parent-access">
                    Track Bus
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="hover-elevate transition-shadow">
              <CardHeader>
                <div className="w-12 h-12 bg-primary/10 rounded-md flex items-center justify-center mb-4 mx-auto">
                  <Truck className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-xl">Driver Interface</CardTitle>
                <CardDescription>
                  Navigate your route and update status in real-time
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/driver">
                  <Button className="w-full" data-testid="button-driver-access">
                    Start Route
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>

          <div className="mt-16 grid md:grid-cols-3 gap-8 text-left">
            <div>
              <h3 className="font-semibold text-lg mb-2">Real-Time Tracking</h3>
              <p className="text-muted-foreground text-sm">
                Monitor bus locations live on an interactive map with automatic updates every few seconds
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-lg mb-2">Smart Alerts</h3>
              <p className="text-muted-foreground text-sm">
                Receive proximity notifications when the bus is approaching your stop
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-lg mb-2">Speed Monitoring</h3>
              <p className="text-muted-foreground text-sm">
                Track bus speed in real-time to ensure safe driving practices
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
