import { pgTable, serial, text, integer, timestamp, unique, check, index } from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";

export const slots = pgTable("slots", {
  id: serial("id").primaryKey(),
  day: text("day").notNull().unique(),
  start: text("start").notNull(),
  end: text("end").notNull(),
  room: text("room").notNull(),
  capacity: integer("capacity").notNull(),
}, (t) => [check("capacity_positive", sql`${t.capacity} > 0`)]);

export const bookings = pgTable("bookings", {
  id: serial("id").primaryKey(),
  slotId: integer("slot_id").notNull().references(() => slots.id),
  student: text("student").notNull(),
}, (t) => [unique("one_booking_per_student").on(t.slotId, t.student)]);

export const feedback = pgTable("feedback", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [index("feedback_name_idx").on(t.name)]);

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const sessions = pgTable("sessions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (t) => [index("sessions_user_id_idx").on(t.userId), index("sessions_expires_at_idx").on(t.expiresAt)]);

export const slotsRelations = relations(slots, ({ many }) => ({ bookings: many(bookings) }));
export const bookingsRelations = relations(bookings, ({ one }) => ({
  slot: one(slots, { fields: [bookings.slotId], references: [slots.id] }),
}));
export const usersRelations = relations(users, ({ many }) => ({ sessions: many(sessions) }));
export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, { fields: [sessions.userId], references: [users.id] }),
}));
