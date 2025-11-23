import { sql } from "drizzle-orm";
import { pgTable, text, varchar, real, integer, boolean, timestamp, jsonb, unique } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const buses = pgTable("buses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  number: text("number").notNull().unique(),
  routeId: varchar("route_id"),
  driverId: varchar("driver_id"),
  currentSpeed: real("current_speed").default(0),
  status: text("status").notNull().default("inactive"),
  capacity: integer("capacity").notNull().default(50),
});

export const routes = pgTable("routes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  color: text("color").notNull(),
  description: text("description"),
});

export const stops = pgTable("stops", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  routeId: varchar("route_id").notNull(),
  name: text("name").notNull(),
  lat: real("lat").notNull(),
  lng: real("lng").notNull(),
  scheduledTime: text("scheduled_time").notNull(),
  order: integer("order").notNull(),
});

export const drivers = pgTable("drivers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  photo: text("photo"),
  licenseNumber: text("license_number").notNull().unique(),
  phone: text("phone").notNull(),
  email: text("email"),
});

export const parents = pgTable("parents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone").notNull(),
  studentName: text("student_name").notNull(),
  busId: varchar("bus_id"),
  pickupStopId: varchar("pickup_stop_id"),
  dropoffStopId: varchar("dropoff_stop_id"),
  reminderMinutes: integer("reminder_minutes").default(10),
  notificationsEnabled: boolean("notifications_enabled").default(true),
});

export const busLocations = pgTable("bus_locations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  busId: varchar("bus_id").notNull(),
  lat: real("lat").notNull(),
  lng: real("lng").notNull(),
  speed: real("speed").notNull(),
  heading: real("heading").notNull(),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
});

export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  parentId: varchar("parent_id"),
  type: text("type").notNull(),
  message: text("message").notNull(),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  read: boolean("read").default(false),
  priority: text("priority").default("normal"),
});

export const students = pgTable("students", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  grade: text("grade").notNull(),
  parentId: varchar("parent_id").notNull(),
  busId: varchar("bus_id"),
  pickupStopId: varchar("pickup_stop_id"),
  dropoffStopId: varchar("dropoff_stop_id"),
  photoUrl: text("photo_url"),
  emergencyContact: text("emergency_contact"),
});

export const attendance = pgTable("attendance", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  studentId: varchar("student_id").notNull(),
  busId: varchar("bus_id").notNull(),
  checkInTime: timestamp("check_in_time"),
  checkOutTime: timestamp("check_out_time"),
  checkInStopId: varchar("check_in_stop_id"),
  checkOutStopId: varchar("check_out_stop_id"),
  date: text("date").notNull(),
  status: text("status").notNull().default("pending"),
  notes: text("notes"),
}, (table) => ({
  uniqueStudentDate: unique("unique_student_date").on(table.studentId, table.date),
}));

export const insertBusSchema = createInsertSchema(buses).omit({ id: true });
export const insertRouteSchema = createInsertSchema(routes).omit({ id: true });
export const insertStopSchema = createInsertSchema(stops).omit({ id: true });
export const insertDriverSchema = createInsertSchema(drivers).omit({ id: true });
export const insertParentSchema = createInsertSchema(parents).omit({ id: true });
export const insertBusLocationSchema = createInsertSchema(busLocations).omit({ id: true, timestamp: true });
export const insertNotificationSchema = createInsertSchema(notifications).omit({ id: true, timestamp: true });
export const insertStudentSchema = createInsertSchema(students).omit({ id: true });
export const insertAttendanceSchema = createInsertSchema(attendance).omit({ id: true }).extend({
  status: z.enum(["pending", "checked_in", "checked_out", "absent"]).default("pending"),
  checkInTime: z.union([z.string().transform(val => new Date(val)), z.undefined()]).optional(),
  checkOutTime: z.union([z.string().transform(val => new Date(val)), z.undefined()]).optional(),
});
export const updateAttendanceSchema = insertAttendanceSchema.pick({
  checkInTime: true,
  checkInStopId: true,
  checkOutTime: true,
  checkOutStopId: true,
  status: true,
  notes: true,
}).partial();

export type InsertBus = z.infer<typeof insertBusSchema>;
export type Bus = typeof buses.$inferSelect;
export type InsertRoute = z.infer<typeof insertRouteSchema>;
export type Route = typeof routes.$inferSelect;
export type InsertStop = z.infer<typeof insertStopSchema>;
export type Stop = typeof stops.$inferSelect;
export type InsertDriver = z.infer<typeof insertDriverSchema>;
export type Driver = typeof drivers.$inferSelect;
export type InsertParent = z.infer<typeof insertParentSchema>;
export type Parent = typeof parents.$inferSelect;
export type InsertBusLocation = z.infer<typeof insertBusLocationSchema>;
export type BusLocation = typeof busLocations.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type Notification = typeof notifications.$inferSelect;
export type InsertStudent = z.infer<typeof insertStudentSchema>;
export type Student = typeof students.$inferSelect;
export type InsertAttendance = z.infer<typeof insertAttendanceSchema>;
export type Attendance = typeof attendance.$inferSelect;

export type BusWithDetails = Bus & {
  route?: Route | null;
  driver?: Driver | null;
  currentLocation?: BusLocation | null;
};

export type RouteWithStops = Route & {
  stops: Stop[];
};

export type ParentWithDetails = Parent & {
  bus?: Bus | null;
  pickupStop?: Stop | null;
  dropoffStop?: Stop | null;
};

export type StudentWithDetails = Student & {
  parent?: Parent | null;
  bus?: Bus | null;
  pickupStop?: Stop | null;
  dropoffStop?: Stop | null;
  todayAttendance?: Attendance | null;
};

export type AttendanceWithDetails = Attendance & {
  student?: Student | null;
  checkInStop?: Stop | null;
  checkOutStop?: Stop | null;
};
