import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import {
  insertBusSchema,
  insertRouteSchema,
  insertStopSchema,
  insertDriverSchema,
  insertParentSchema,
  insertBusLocationSchema,
  insertNotificationSchema,
  insertStudentSchema,
  insertAttendanceSchema,
  updateAttendanceSchema,
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  app.get("/api/buses", async (_req, res) => {
    try {
      const buses = await storage.getBuses();
      res.json(buses);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch buses" });
    }
  });

  app.get("/api/buses/:id", async (req, res) => {
    try {
      const bus = await storage.getBus(req.params.id);
      if (!bus) {
        return res.status(404).json({ error: "Bus not found" });
      }
      res.json(bus);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch bus" });
    }
  });

  app.get("/api/buses/driver/:driverId", async (req, res) => {
    try {
      const bus = await storage.getBusByDriver(req.params.driverId);
      if (!bus) {
        return res.status(404).json({ error: "No bus assigned to this driver" });
      }
      res.json(bus);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch bus" });
    }
  });

  app.post("/api/buses", async (req, res) => {
    try {
      const validatedData = insertBusSchema.parse(req.body);
      const bus = await storage.createBus(validatedData);
      res.status(201).json(bus);
    } catch (error) {
      res.status(400).json({ error: "Invalid bus data" });
    }
  });

  app.patch("/api/buses/:id", async (req, res) => {
    try {
      const bus = await storage.updateBus(req.params.id, req.body);
      if (!bus) {
        return res.status(404).json({ error: "Bus not found" });
      }
      res.json(bus);
    } catch (error) {
      res.status(500).json({ error: "Failed to update bus" });
    }
  });

  app.get("/api/routes", async (_req, res) => {
    try {
      const routes = await storage.getRoutes();
      res.json(routes);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch routes" });
    }
  });

  app.get("/api/routes/:id", async (req, res) => {
    try {
      const route = await storage.getRoute(req.params.id);
      if (!route) {
        return res.status(404).json({ error: "Route not found" });
      }
      res.json(route);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch route" });
    }
  });

  app.post("/api/routes", async (req, res) => {
    try {
      const validatedData = insertRouteSchema.parse(req.body);
      const route = await storage.createRoute(validatedData);
      res.status(201).json(route);
    } catch (error) {
      res.status(400).json({ error: "Invalid route data" });
    }
  });

  app.get("/api/stops/:routeId", async (req, res) => {
    try {
      const stops = await storage.getStops(req.params.routeId);
      res.json(stops);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch stops" });
    }
  });

  app.post("/api/stops", async (req, res) => {
    try {
      const validatedData = insertStopSchema.parse(req.body);
      const stop = await storage.createStop(validatedData);
      res.status(201).json(stop);
    } catch (error) {
      res.status(400).json({ error: "Invalid stop data" });
    }
  });

  app.get("/api/drivers", async (_req, res) => {
    try {
      const drivers = await storage.getDrivers();
      res.json(drivers);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch drivers" });
    }
  });

  app.get("/api/drivers/:id", async (req, res) => {
    try {
      const driver = await storage.getDriver(req.params.id);
      if (!driver) {
        return res.status(404).json({ error: "Driver not found" });
      }
      res.json(driver);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch driver" });
    }
  });

  app.post("/api/drivers", async (req, res) => {
    try {
      const validatedData = insertDriverSchema.parse(req.body);
      const driver = await storage.createDriver(validatedData);
      res.status(201).json(driver);
    } catch (error) {
      res.status(400).json({ error: "Invalid driver data" });
    }
  });

  app.get("/api/driver/me", async (_req, res) => {
    try {
      const drivers = await storage.getDrivers();
      const driver = drivers[0];
      if (!driver) {
        return res.status(404).json({ error: "Driver not found" });
      }
      res.json(driver);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch driver" });
    }
  });

  app.get("/api/parents", async (_req, res) => {
    try {
      const parents = await storage.getParents();
      res.json(parents);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch parents" });
    }
  });

  app.get("/api/parents/:id", async (req, res) => {
    try {
      const parent = await storage.getParent(req.params.id);
      if (!parent) {
        return res.status(404).json({ error: "Parent not found" });
      }
      res.json(parent);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch parent" });
    }
  });

  app.get("/api/parent/me", async (_req, res) => {
    try {
      const parents = await storage.getParents();
      const parent = parents[0];
      if (!parent) {
        return res.status(404).json({ error: "Parent not found" });
      }
      const parentWithDetails = await storage.getParent(parent.id);
      res.json(parentWithDetails);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch parent" });
    }
  });

  app.post("/api/parents", async (req, res) => {
    try {
      const validatedData = insertParentSchema.parse(req.body);
      const parent = await storage.createParent(validatedData);
      res.status(201).json(parent);
    } catch (error) {
      res.status(400).json({ error: "Invalid parent data" });
    }
  });

  app.patch("/api/parents/:id", async (req, res) => {
    try {
      const parent = await storage.updateParent(req.params.id, req.body);
      if (!parent) {
        return res.status(404).json({ error: "Parent not found" });
      }
      res.json(parent);
    } catch (error) {
      res.status(500).json({ error: "Failed to update parent" });
    }
  });

  app.get("/api/bus-locations", async (_req, res) => {
    try {
      const locations = await storage.getBusLocations();
      res.json(locations);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch bus locations" });
    }
  });

  app.get("/api/bus-locations/:busId", async (req, res) => {
    try {
      const location = await storage.getBusLocation(req.params.busId);
      if (!location) {
        return res.status(404).json({ error: "Bus location not found" });
      }
      res.json(location);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch bus location" });
    }
  });

  app.post("/api/bus-locations", async (req, res) => {
    try {
      const validatedData = insertBusLocationSchema.parse(req.body);
      const location = await storage.createBusLocation(validatedData);
      
      broadcastLocationUpdate(location);
      
      res.status(201).json(location);
    } catch (error) {
      res.status(400).json({ error: "Invalid location data" });
    }
  });

  app.get("/api/notifications", async (req, res) => {
    try {
      const parentId = req.query.parentId as string | undefined;
      const notifications = await storage.getNotifications(parentId);
      res.json(notifications);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch notifications" });
    }
  });

  app.get("/api/notifications/parent/:parentId", async (req, res) => {
    try {
      const notifications = await storage.getNotifications(req.params.parentId);
      res.json(notifications);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch notifications" });
    }
  });

  app.post("/api/notifications", async (req, res) => {
    try {
      const validatedData = insertNotificationSchema.parse(req.body);
      const notification = await storage.createNotification(validatedData);
      res.status(201).json(notification);
    } catch (error) {
      res.status(400).json({ error: "Invalid notification data" });
    }
  });

  app.patch("/api/notifications/:id/read", async (req, res) => {
    try {
      const notification = await storage.markNotificationRead(req.params.id);
      if (!notification) {
        return res.status(404).json({ error: "Notification not found" });
      }
      res.json(notification);
    } catch (error) {
      res.status(500).json({ error: "Failed to mark notification as read" });
    }
  });

  app.delete("/api/notifications/:id", async (req, res) => {
    try {
      const success = await storage.deleteNotification(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Notification not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete notification" });
    }
  });

  app.delete("/api/notifications", async (req, res) => {
    try {
      const parentId = req.query.parentId as string | undefined;
      await storage.clearNotifications(parentId);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to clear notifications" });
    }
  });

  app.get("/api/students", async (req, res) => {
    try {
      const busId = req.query.busId as string | undefined;
      const students = await storage.getStudents(busId);
      res.json(students);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch students" });
    }
  });

  app.get("/api/students/:id", async (req, res) => {
    try {
      const student = await storage.getStudent(req.params.id);
      if (!student) {
        return res.status(404).json({ error: "Student not found" });
      }
      res.json(student);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch student" });
    }
  });

  app.post("/api/students", async (req, res) => {
    try {
      const validatedData = insertStudentSchema.parse(req.body);
      
      const parent = await storage.getParent(validatedData.parentId);
      if (!parent) {
        return res.status(400).json({ error: "Parent not found" });
      }
      
      if (validatedData.busId) {
        const bus = await storage.getBus(validatedData.busId);
        if (!bus) {
          return res.status(400).json({ error: "Bus not found" });
        }
      }
      
      const student = await storage.createStudent(validatedData);
      res.status(201).json(student);
    } catch (error) {
      res.status(400).json({ error: "Invalid student data" });
    }
  });

  app.get("/api/attendance", async (req, res) => {
    try {
      const busId = req.query.busId as string | undefined;
      const date = req.query.date as string | undefined;
      const attendance = await storage.getAttendance(busId, date);
      res.json(attendance);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch attendance" });
    }
  });

  app.post("/api/attendance", async (req, res) => {
    try {
      const validatedData = insertAttendanceSchema.parse(req.body);
      
      const student = await storage.getStudent(validatedData.studentId);
      if (!student) {
        return res.status(400).json({ error: "Student not found" });
      }
      
      const bus = await storage.getBus(validatedData.busId);
      if (!bus) {
        return res.status(400).json({ error: "Bus not found" });
      }
      
      if (student.busId !== validatedData.busId) {
        return res.status(400).json({ error: "Student is not assigned to this bus" });
      }
      
      const existing = await storage.getStudentAttendance(validatedData.studentId, validatedData.date);
      if (existing) {
        return res.status(409).json({ error: "Attendance record already exists for this student on this date" });
      }
      
      const attendance = await storage.createAttendance(validatedData);
      res.status(201).json(attendance);
    } catch (error: any) {
      if (error && typeof error === "object" && "code" in error && error.code === "23505") {
        return res.status(409).json({ error: "Attendance record already exists for this student on this date" });
      }
      if (error?.name === "ZodError") {
        return res.status(400).json({ error: "Invalid attendance data", details: error.issues });
      }
      console.error("Unexpected error creating attendance:", error);
      res.status(500).json({ error: "Failed to create attendance record" });
    }
  });

  app.patch("/api/attendance/:id", async (req, res) => {
    try {
      const validatedData = updateAttendanceSchema.parse(req.body);
      const attendance = await storage.updateAttendance(req.params.id, validatedData);
      if (!attendance) {
        return res.status(404).json({ error: "Attendance record not found" });
      }
      res.json(attendance);
    } catch (error: any) {
      if (error?.name === "ZodError") {
        return res.status(400).json({ error: "Invalid attendance data", details: error.issues });
      }
      console.error("Unexpected error updating attendance:", error);
      res.status(500).json({ error: "Failed to update attendance record" });
    }
  });

  const httpServer = createServer(app);

  const wss = new WebSocketServer({ server: httpServer, path: "/ws" });

  const clients = new Set<WebSocket>();

  wss.on("connection", (ws) => {
    console.log("New WebSocket client connected");
    clients.add(ws);

    ws.on("message", async (message) => {
      try {
        const data = JSON.parse(message.toString());
        
        if (data.type === "location_update") {
          const location = await storage.createBusLocation(data.payload);
          broadcastLocationUpdate(location);
        }
      } catch (error) {
        console.error("WebSocket message error:", error);
      }
    });

    ws.on("close", () => {
      console.log("WebSocket client disconnected");
      clients.delete(ws);
    });

    ws.on("error", (error) => {
      console.error("WebSocket error:", error);
      clients.delete(ws);
    });
  });

  function broadcastLocationUpdate(location: any) {
    const message = JSON.stringify({
      type: "location_update",
      payload: location,
    });

    clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
  }

  setInterval(async () => {
    const buses = await storage.getBuses();
    for (const bus of buses) {
      if (bus.status === "active") {
        const currentLocation = await storage.getBusLocation(bus.id);
        if (currentLocation) {
          const newLat = currentLocation.lat + (Math.random() - 0.5) * 0.001;
          const newLng = currentLocation.lng + (Math.random() - 0.5) * 0.001;
          const newSpeed = Math.max(0, currentLocation.speed + (Math.random() - 0.5) * 5);
          
          const updatedLocation = await storage.createBusLocation({
            busId: bus.id,
            lat: newLat,
            lng: newLng,
            speed: newSpeed,
            heading: currentLocation.heading,
          });
          
          broadcastLocationUpdate(updatedLocation);
        }
      }
    }
  }, 5000);

  return httpServer;
}
