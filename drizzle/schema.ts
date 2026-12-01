import { boolean, int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export const applications = mysqlTable("applications", {
  id: int("id").autoincrement().primaryKey(),
  applicationId: varchar("applicationId", { length: 32 }).notNull().unique(),
  applicationType: mysqlEnum("applicationType", ["player", "franchise"]).notNull(),
  status: mysqlEnum("status", ["pending", "under_review", "approved", "rejected"]).default("pending").notNull(),

  fullName: varchar("fullName", { length: 160 }).notNull(),
  phone: varchar("phone", { length: 32 }).notNull(),
  email: varchar("email", { length: 320 }),
  address: text("address"),
  dateOfBirth: varchar("dateOfBirth", { length: 32 }),
  age: varchar("age", { length: 8 }),

  playerRole: varchar("playerRole", { length: 40 }),
  battingStyle: varchar("battingStyle", { length: 40 }),
  bowlingStyle: varchar("bowlingStyle", { length: 60 }),
  experience: text("experience"),
  jerseySize: varchar("jerseySize", { length: 12 }),
  emergencyContactName: varchar("emergencyContactName", { length: 160 }),
  emergencyContactPhone: varchar("emergencyContactPhone", { length: 32 }),

  ownerName: varchar("ownerName", { length: 160 }),
  managerName: varchar("managerName", { length: 160 }),
  teamDescription: text("teamDescription"),
  homeGround: varchar("homeGround", { length: 180 }),
  teamColor: varchar("teamColor", { length: 80 }),
  preferredFranchise: varchar("preferredFranchise", { length: 100 }),
  photoKey: varchar("photoKey", { length: 255 }),

  paymentMethod: mysqlEnum("paymentMethod", ["bkash", "nagad"]).notNull(),
  transactionId: varchar("transactionId", { length: 120 }).notNull().unique(),
  consent: boolean("consent").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type Application = typeof applications.$inferSelect;
export type InsertApplication = typeof applications.$inferInsert;
