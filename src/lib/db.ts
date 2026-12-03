import mongoose from "mongoose";

/**
 * MongoDB connection with graceful degradation.
 * When MONGODB_URI is empty the app runs in demo mode: callers check
 * isDatabaseConfigured() and skip persistence instead of failing.
 * The connection is cached on globalThis so hot reloads and warm
 * serverless invocations reuse it.
 */

interface MongooseCache {
  connection: typeof mongoose | null;
  pending: Promise<typeof mongoose> | null;
}

const globalStore = globalThis as typeof globalThis & { __riwayahMongoose?: MongooseCache };

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.MONGODB_URI?.trim());
}

/** Connects (once) and returns the mongoose instance, or null in demo mode. */
export async function connectToDatabase(): Promise<typeof mongoose | null> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) return null;

  const cache = (globalStore.__riwayahMongoose ??= { connection: null, pending: null });
  if (cache.connection) return cache.connection;

  cache.pending ??= mongoose.connect(uri, {
    dbName: process.env.MONGODB_DB?.trim() || "riwayah",
    bufferCommands: false,
    serverSelectionTimeoutMS: 8000,
  });

  try {
    cache.connection = await cache.pending;
    return cache.connection;
  } catch (error) {
    cache.pending = null;
    throw error;
  }
}

/** True for MongoDB duplicate-key errors (e.g. a reference ID collision). */
export function isDuplicateKeyError(error: unknown): boolean {
  return typeof error === "object" && error !== null && (error as { code?: unknown }).code === 11000;
}
