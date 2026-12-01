import { and, desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { applications, InsertApplication, users, InsertUser } from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) throw new Error("Database is not available");

  const values: InsertUser = { openId: user.openId };
  const updateSet: Record<string, unknown> = {};
  const textFields = ["name", "email", "loginMethod"] as const;
  textFields.forEach(field => {
    if (user[field] !== undefined) {
      values[field] = user[field] ?? null;
      updateSet[field] = user[field] ?? null;
    }
  });
  if (user.lastSignedIn !== undefined) {
    values.lastSignedIn = user.lastSignedIn;
    updateSet.lastSignedIn = user.lastSignedIn;
  }
  if (user.role !== undefined) {
    values.role = user.role;
    updateSet.role = user.role;
  } else if (user.openId === ENV.ownerOpenId) {
    values.role = "admin";
    updateSet.role = "admin";
  }
  if (!values.lastSignedIn) values.lastSignedIn = new Date();
  if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();

  await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result[0];
}

export async function createApplication(data: InsertApplication) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(applications).values(data);
  const result = await db.select().from(applications).where(eq(applications.applicationId, data.applicationId)).limit(1);
  return result[0];
}

export async function getApplicationByTransactionId(transactionId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(applications).where(eq(applications.transactionId, transactionId)).limit(1);
  return result[0];
}

export async function getApplicationByIdAndPhone(applicationId: string, phone: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(applications)
    .where(and(eq(applications.applicationId, applicationId), eq(applications.phone, phone)))
    .limit(1);
  return result[0];
}

export async function listApplications() {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  return db.select().from(applications).orderBy(desc(applications.createdAt));
}

export async function updateApplicationStatus(applicationId: string, status: "pending" | "under_review" | "approved" | "rejected") {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.update(applications).set({ status, updatedAt: new Date() }).where(eq(applications.applicationId, applicationId));
  const result = await db.select().from(applications).where(eq(applications.applicationId, applicationId)).limit(1);
  return result[0];
}
