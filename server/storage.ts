import {
  type Bus,
  type InsertBus,
  type Route,
  type InsertRoute,
  type Stop,
  type InsertStop,
  type Driver,
  type InsertDriver,
  type Parent,
  type InsertParent,
  type BusLocation,
  type InsertBusLocation,
  type Notification,
  type InsertNotification,
  type Student,
  type InsertStudent,
  type Attendance,
  type InsertAttendance,
  type BusWithDetails,
  type RouteWithStops,
  type ParentWithDetails,
  type StudentWithDetails,
  type AttendanceWithDetails,
  buses,
  routes,
  stops,
  drivers,
  parents,
  busLocations,
  notifications,
  students,
  attendance,
} from "@shared/schema";
import { db } from "../db/index";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  getBuses(): Promise<BusWithDetails[]>;
  getBus(id: string): Promise<BusWithDetails | undefined>;
  getBusByDriver(driverId: string): Promise<BusWithDetails | undefined>;
  createBus(bus: InsertBus): Promise<Bus>;
  updateBus(id: string, bus: Partial<InsertBus>): Promise<Bus | undefined>;
  
  getRoutes(): Promise<Route[]>;
  getRoute(id: string): Promise<RouteWithStops | undefined>;
  createRoute(route: InsertRoute): Promise<Route>;
  
  getStops(routeId: string): Promise<Stop[]>;
  createStop(stop: InsertStop): Promise<Stop>;
  
  getDrivers(): Promise<Driver[]>;
  getDriver(id: string): Promise<Driver | undefined>;
  createDriver(driver: InsertDriver): Promise<Driver>;
  
  getParents(): Promise<Parent[]>;
  getParent(id: string): Promise<ParentWithDetails | undefined>;
  createParent(parent: InsertParent): Promise<Parent>;
  updateParent(id: string, parent: Partial<InsertParent>): Promise<Parent | undefined>;
  
  getBusLocations(): Promise<BusLocation[]>;
  getBusLocation(busId: string): Promise<BusLocation | undefined>;
  createBusLocation(location: InsertBusLocation): Promise<BusLocation>;
  
  getNotifications(parentId?: string): Promise<Notification[]>;
  createNotification(notification: InsertNotification): Promise<Notification>;
  markNotificationRead(id: string): Promise<Notification | undefined>;
  deleteNotification(id: string): Promise<boolean>;
  clearNotifications(parentId?: string): Promise<boolean>;
  
  getStudents(busId?: string): Promise<StudentWithDetails[]>;
  getStudent(id: string): Promise<StudentWithDetails | undefined>;
  createStudent(student: InsertStudent): Promise<Student>;
  
  getAttendance(busId?: string, date?: string): Promise<AttendanceWithDetails[]>;
  getStudentAttendance(studentId: string, date: string): Promise<Attendance | undefined>;
  createAttendance(attendance: InsertAttendance): Promise<Attendance>;
  updateAttendance(id: string, attendance: Partial<InsertAttendance>): Promise<Attendance | undefined>;
  
  seedDatabase(): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async seedDatabase(): Promise<void> {
    const existingDrivers = await db.select().from(drivers).limit(1);
    if (existingDrivers.length > 0) {
      console.log("Database already seeded, skipping seed data");
      return;
    }

    console.log("Seeding database with initial data...");
    const [driver1, driver2] = await db.insert(drivers).values([
      {
        name: "John Smith",
        photo: "/api/placeholder/driver1",
        licenseNumber: "CDL-12345",
        phone: "(555) 123-4567",
        email: "john.smith@school.edu",
      },
      {
        name: "Sarah Johnson",
        photo: "/api/placeholder/driver2",
        licenseNumber: "CDL-67890",
        phone: "(555) 987-6543",
        email: "sarah.johnson@school.edu",
      },
    ]).returning();

    const [route1, route2] = await db.insert(routes).values([
      {
        name: "Route A - North District",
        color: "#F59E0B",
        description: "Covers northern residential areas",
      },
      {
        name: "Route B - South District",
        color: "#3B82F6",
        description: "Covers southern residential areas",
      },
    ]).returning();

    const route1Stops = await db.insert(stops).values([
      {
        routeId: route1.id,
        name: "Maple Street & Oak Avenue",
        lat: 40.7128,
        lng: -74.0060,
        scheduledTime: "7:30 AM",
        order: 0,
      },
      {
        routeId: route1.id,
        name: "Pine Street School",
        lat: 40.7200,
        lng: -74.0100,
        scheduledTime: "7:45 AM",
        order: 1,
      },
      {
        routeId: route1.id,
        name: "Central Elementary",
        lat: 40.7250,
        lng: -74.0150,
        scheduledTime: "8:00 AM",
        order: 2,
      },
    ]).returning();

    await db.insert(stops).values([
      {
        routeId: route2.id,
        name: "Elm Street & 5th Avenue",
        lat: 40.7100,
        lng: -73.9950,
        scheduledTime: "7:35 AM",
        order: 0,
      },
      {
        routeId: route2.id,
        name: "Riverside Park",
        lat: 40.7050,
        lng: -73.9900,
        scheduledTime: "7:50 AM",
        order: 1,
      },
    ]);

    const [bus1, bus2] = await db.insert(buses).values([
      {
        number: "101",
        routeId: route1.id,
        driverId: driver1.id,
        currentSpeed: 25,
        status: "active",
        capacity: 48,
      },
      {
        number: "202",
        routeId: route2.id,
        driverId: driver2.id,
        currentSpeed: 0,
        status: "stopped",
        capacity: 52,
      },
    ]).returning();

    await db.insert(busLocations).values([
      {
        busId: bus1.id,
        lat: 40.7200,
        lng: -74.0100,
        speed: 25,
        heading: 45,
      },
      {
        busId: bus2.id,
        lat: 40.7100,
        lng: -73.9950,
        speed: 0,
        heading: 180,
      },
    ]);

    const [parent1, parent2, parent3] = await db.insert(parents).values([
      {
        name: "Emily Davis",
        email: "emily.davis@email.com",
        phone: "(555) 234-5678",
        studentName: "Tommy Davis",
        busId: bus1.id,
        pickupStopId: route1Stops[0].id,
        dropoffStopId: route1Stops[0].id,
        reminderMinutes: 10,
        notificationsEnabled: true,
      },
      {
        name: "Michael Johnson",
        email: "michael.j@email.com",
        phone: "(555) 345-6789",
        studentName: "Emma Johnson",
        busId: bus1.id,
        pickupStopId: route1Stops[1].id,
        dropoffStopId: route1Stops[1].id,
        reminderMinutes: 15,
        notificationsEnabled: true,
      },
      {
        name: "Sarah Wilson",
        email: "sarah.w@email.com",
        phone: "(555) 456-7890",
        studentName: "Lucas Wilson",
        busId: bus1.id,
        pickupStopId: route1Stops[0].id,
        dropoffStopId: route1Stops[0].id,
        reminderMinutes: 10,
        notificationsEnabled: true,
      },
    ]).returning();

    const [student1, student2, student3] = await db.insert(students).values([
      {
        name: "Tommy Davis",
        grade: "5th",
        parentId: parent1.id,
        busId: bus1.id,
        pickupStopId: route1Stops[0].id,
        dropoffStopId: route1Stops[0].id,
        emergencyContact: "(555) 234-9999",
      },
      {
        name: "Emma Johnson",
        grade: "4th",
        parentId: parent2.id,
        busId: bus1.id,
        pickupStopId: route1Stops[1].id,
        dropoffStopId: route1Stops[1].id,
        emergencyContact: "(555) 345-9999",
      },
      {
        name: "Lucas Wilson",
        grade: "3rd",
        parentId: parent3.id,
        busId: bus1.id,
        pickupStopId: route1Stops[0].id,
        dropoffStopId: route1Stops[0].id,
        emergencyContact: "(555) 456-9999",
      },
    ]).returning();

    const today = new Date().toISOString().split('T')[0];
    await db.insert(attendance).values([
      {
        studentId: student1.id,
        busId: bus1.id,
        date: today,
        status: "checked_in",
        checkInTime: new Date(new Date().setHours(7, 32, 0)),
        checkInStopId: route1Stops[0].id,
      },
      {
        studentId: student2.id,
        busId: bus1.id,
        date: today,
        status: "checked_in",
        checkInTime: new Date(new Date().setHours(7, 47, 0)),
        checkInStopId: route1Stops[1].id,
      },
      {
        studentId: student3.id,
        busId: bus1.id,
        date: today,
        status: "pending",
      },
    ]);

    await db.insert(notifications).values([
      {
        parentId: parent1.id,
        type: "proximity",
        message: "Bus 101 is 5 minutes away from Maple Street & Oak Avenue",
        read: false,
        priority: "high",
      },
      {
        parentId: parent1.id,
        type: "reminder",
        message: "Reminder: Bus 101 pickup at 7:30 AM tomorrow",
        read: true,
        priority: "normal",
      },
    ]);

    console.log("Database seeding completed successfully");
  }

  async getBuses(): Promise<BusWithDetails[]> {
    const allBuses = await db.select().from(buses);
    
    const busesWithDetails = await Promise.all(
      allBuses.map(async (bus) => {
        const route = bus.routeId 
          ? (await db.select().from(routes).where(eq(routes.id, bus.routeId)))[0]
          : null;
        
        const driver = bus.driverId
          ? (await db.select().from(drivers).where(eq(drivers.id, bus.driverId)))[0]
          : null;
        
        const location = (await db.select().from(busLocations)
          .where(eq(busLocations.busId, bus.id))
          .orderBy(desc(busLocations.timestamp))
          .limit(1))[0];
        
        return {
          ...bus,
          route: route || null,
          driver: driver || null,
          currentLocation: location || null,
        };
      })
    );
    
    return busesWithDetails;
  }

  async getBus(id: string): Promise<BusWithDetails | undefined> {
    const [bus] = await db.select().from(buses).where(eq(buses.id, id));
    if (!bus) return undefined;
    
    const route = bus.routeId 
      ? (await db.select().from(routes).where(eq(routes.id, bus.routeId)))[0]
      : null;
    
    const driver = bus.driverId
      ? (await db.select().from(drivers).where(eq(drivers.id, bus.driverId)))[0]
      : null;
    
    const location = (await db.select().from(busLocations)
      .where(eq(busLocations.busId, bus.id))
      .orderBy(desc(busLocations.timestamp))
      .limit(1))[0];
    
    return {
      ...bus,
      route: route || null,
      driver: driver || null,
      currentLocation: location || null,
    };
  }

  async getBusByDriver(driverId: string): Promise<BusWithDetails | undefined> {
    const [bus] = await db.select().from(buses).where(eq(buses.driverId, driverId));
    if (!bus) return undefined;
    return this.getBus(bus.id);
  }

  async createBus(insertBus: InsertBus): Promise<Bus> {
    const [bus] = await db.insert(buses).values(insertBus).returning();
    return bus;
  }

  async updateBus(id: string, updateData: Partial<InsertBus>): Promise<Bus | undefined> {
    const [updated] = await db.update(buses)
      .set(updateData)
      .where(eq(buses.id, id))
      .returning();
    return updated;
  }

  async getRoutes(): Promise<Route[]> {
    return await db.select().from(routes);
  }

  async getRoute(id: string): Promise<RouteWithStops | undefined> {
    const [route] = await db.select().from(routes).where(eq(routes.id, id));
    if (!route) return undefined;
    
    const routeStops = await db.select().from(stops)
      .where(eq(stops.routeId, id))
      .orderBy(stops.order);
    
    return { ...route, stops: routeStops };
  }

  async createRoute(insertRoute: InsertRoute): Promise<Route> {
    const [route] = await db.insert(routes).values(insertRoute).returning();
    return route;
  }

  async getStops(routeId: string): Promise<Stop[]> {
    return await db.select().from(stops)
      .where(eq(stops.routeId, routeId))
      .orderBy(stops.order);
  }

  async createStop(insertStop: InsertStop): Promise<Stop> {
    const [stop] = await db.insert(stops).values(insertStop).returning();
    return stop;
  }

  async getDrivers(): Promise<Driver[]> {
    return await db.select().from(drivers);
  }

  async getDriver(id: string): Promise<Driver | undefined> {
    const [driver] = await db.select().from(drivers).where(eq(drivers.id, id));
    return driver;
  }

  async createDriver(insertDriver: InsertDriver): Promise<Driver> {
    const [driver] = await db.insert(drivers).values(insertDriver).returning();
    return driver;
  }

  async getParents(): Promise<Parent[]> {
    return await db.select().from(parents);
  }

  async getParent(id: string): Promise<ParentWithDetails | undefined> {
    const [parent] = await db.select().from(parents).where(eq(parents.id, id));
    if (!parent) return undefined;
    
    const bus = parent.busId
      ? (await db.select().from(buses).where(eq(buses.id, parent.busId)))[0]
      : null;
    
    const pickupStop = parent.pickupStopId
      ? (await db.select().from(stops).where(eq(stops.id, parent.pickupStopId)))[0]
      : null;
    
    const dropoffStop = parent.dropoffStopId
      ? (await db.select().from(stops).where(eq(stops.id, parent.dropoffStopId)))[0]
      : null;
    
    return {
      ...parent,
      bus: bus || null,
      pickupStop: pickupStop || null,
      dropoffStop: dropoffStop || null,
    };
  }

  async createParent(insertParent: InsertParent): Promise<Parent> {
    const [parent] = await db.insert(parents).values(insertParent).returning();
    return parent;
  }

  async updateParent(id: string, updateData: Partial<InsertParent>): Promise<Parent | undefined> {
    const [updated] = await db.update(parents)
      .set(updateData)
      .where(eq(parents.id, id))
      .returning();
    return updated;
  }

  async getBusLocations(): Promise<BusLocation[]> {
    const latestLocations = await db
      .select()
      .from(busLocations)
      .orderBy(desc(busLocations.timestamp));
    
    const uniqueLocations = new Map<string, BusLocation>();
    for (const location of latestLocations) {
      if (!uniqueLocations.has(location.busId)) {
        uniqueLocations.set(location.busId, location);
      }
    }
    
    return Array.from(uniqueLocations.values());
  }

  async getBusLocation(busId: string): Promise<BusLocation | undefined> {
    const [location] = await db.select().from(busLocations)
      .where(eq(busLocations.busId, busId))
      .orderBy(desc(busLocations.timestamp))
      .limit(1);
    return location;
  }

  async createBusLocation(insertLocation: InsertBusLocation): Promise<BusLocation> {
    const [location] = await db.insert(busLocations).values(insertLocation).returning();
    return location;
  }

  async getNotifications(parentId?: string): Promise<Notification[]> {
    if (parentId) {
      return await db.select().from(notifications)
        .where(eq(notifications.parentId, parentId))
        .orderBy(desc(notifications.timestamp));
    }
    return await db.select().from(notifications)
      .orderBy(desc(notifications.timestamp));
  }

  async createNotification(insertNotification: InsertNotification): Promise<Notification> {
    const [notification] = await db.insert(notifications).values(insertNotification).returning();
    return notification;
  }

  async markNotificationRead(id: string): Promise<Notification | undefined> {
    const [updated] = await db.update(notifications)
      .set({ read: true })
      .where(eq(notifications.id, id))
      .returning();
    return updated;
  }

  async deleteNotification(id: string): Promise<boolean> {
    const result = await db.delete(notifications).where(eq(notifications.id, id));
    return result.rowCount ? result.rowCount > 0 : false;
  }

  async clearNotifications(parentId?: string): Promise<boolean> {
    if (parentId) {
      await db.delete(notifications).where(eq(notifications.parentId, parentId));
    } else {
      await db.delete(notifications);
    }
    return true;
  }

  async getStudents(busId?: string): Promise<StudentWithDetails[]> {
    const query = busId 
      ? db.select().from(students).where(eq(students.busId, busId))
      : db.select().from(students);
    
    const allStudents = await query;
    
    const studentsWithDetails = await Promise.all(
      allStudents.map(async (student) => {
        const parent = (await db.select().from(parents).where(eq(parents.id, student.parentId)))[0] || null;
        const bus = student.busId ? (await db.select().from(buses).where(eq(buses.id, student.busId)))[0] : null;
        const pickupStop = student.pickupStopId ? (await db.select().from(stops).where(eq(stops.id, student.pickupStopId)))[0] : null;
        const dropoffStop = student.dropoffStopId ? (await db.select().from(stops).where(eq(stops.id, student.dropoffStopId)))[0] : null;
        
        const today = new Date().toISOString().split('T')[0];
        const todayAttendance = (await db.select().from(attendance)
          .where(and(eq(attendance.studentId, student.id), eq(attendance.date, today)))
          .limit(1))[0] || null;
        
        return {
          ...student,
          parent: parent || null,
          bus: bus || null,
          pickupStop: pickupStop || null,
          dropoffStop: dropoffStop || null,
          todayAttendance: todayAttendance || null,
        };
      })
    );
    
    return studentsWithDetails;
  }

  async getStudent(id: string): Promise<StudentWithDetails | undefined> {
    const [student] = await db.select().from(students).where(eq(students.id, id));
    if (!student) return undefined;
    
    const parent = (await db.select().from(parents).where(eq(parents.id, student.parentId)))[0] || null;
    const bus = student.busId ? (await db.select().from(buses).where(eq(buses.id, student.busId)))[0] : null;
    const pickupStop = student.pickupStopId ? (await db.select().from(stops).where(eq(stops.id, student.pickupStopId)))[0] : null;
    const dropoffStop = student.dropoffStopId ? (await db.select().from(stops).where(eq(stops.id, student.dropoffStopId)))[0] : null;
    
    const today = new Date().toISOString().split('T')[0];
    const todayAttendance = (await db.select().from(attendance)
      .where(and(eq(attendance.studentId, student.id), eq(attendance.date, today)))
      .limit(1))[0] || null;
    
    return {
      ...student,
      parent: parent || null,
      bus: bus || null,
      pickupStop: pickupStop || null,
      dropoffStop: dropoffStop || null,
      todayAttendance: todayAttendance || null,
    };
  }

  async createStudent(insertStudent: InsertStudent): Promise<Student> {
    const [student] = await db.insert(students).values(insertStudent).returning();
    return student;
  }

  async getAttendance(busId?: string, date?: string): Promise<AttendanceWithDetails[]> {
    let query = db.select().from(attendance);
    
    const conditions = [];
    if (busId) conditions.push(eq(attendance.busId, busId));
    if (date) conditions.push(eq(attendance.date, date));
    
    const allAttendance = conditions.length > 0
      ? await query.where(and(...conditions)).orderBy(desc(attendance.checkInTime))
      : await query.orderBy(desc(attendance.checkInTime));
    
    const attendanceWithDetails = await Promise.all(
      allAttendance.map(async (record) => {
        const student = (await db.select().from(students).where(eq(students.id, record.studentId)))[0] || null;
        const checkInStop = record.checkInStopId ? (await db.select().from(stops).where(eq(stops.id, record.checkInStopId)))[0] : null;
        const checkOutStop = record.checkOutStopId ? (await db.select().from(stops).where(eq(stops.id, record.checkOutStopId)))[0] : null;
        
        return {
          ...record,
          student: student || null,
          checkInStop: checkInStop || null,
          checkOutStop: checkOutStop || null,
        };
      })
    );
    
    return attendanceWithDetails;
  }

  async getStudentAttendance(studentId: string, date: string): Promise<Attendance | undefined> {
    const [record] = await db.select().from(attendance)
      .where(and(eq(attendance.studentId, studentId), eq(attendance.date, date)))
      .limit(1);
    return record;
  }

  async createAttendance(insertAttendance: InsertAttendance): Promise<Attendance> {
    const [record] = await db.insert(attendance).values(insertAttendance).returning();
    return record;
  }

  async updateAttendance(id: string, updateData: Partial<InsertAttendance>): Promise<Attendance | undefined> {
    const [updated] = await db.update(attendance)
      .set(updateData)
      .where(eq(attendance.id, id))
      .returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
