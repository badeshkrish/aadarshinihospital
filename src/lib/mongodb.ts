import dns from "node:dns";
import mongoose from "mongoose";

// Helps some Windows/Node DNS setups with Atlas SRV records
dns.setDefaultResultOrder("ipv4first");

const MONGODB_URI = process.env.MONGODB_URI?.trim();
const MONGODB_DIRECT_URI = process.env.MONGODB_DIRECT_URI?.trim();
const DATABASE_NAME = process.env.DATABASE_NAME || "aadarshini_hospital";
const MONGO_RETRY_COOLDOWN_MS = 5 * 60 * 1000;

declare global {
  // eslint-disable-next-line no-var
  var mongooseCache: MongooseCache | undefined;
  // eslint-disable-next-line no-var
  var mongooseUnavailableUntil: number | undefined;
}

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

const cached: MongooseCache = global.mongooseCache ?? {
  conn: null,
  promise: null,
};

global.mongooseCache = cached;

export function getMongoDatabaseName(): string {
  return DATABASE_NAME;
}

export function getMongoConnectionUri(): string | null {
  return MONGODB_DIRECT_URI || MONGODB_URI || null;
}

/** Use local JSON files for reads (fast local dev when Atlas is unreachable). */
export function preferLocalJson(): boolean {
  return process.env.MONGODB_PREFER_JSON === "true";
}

function isMongoInCooldown(): boolean {
  const until = global.mongooseUnavailableUntil;
  return until !== undefined && Date.now() < until;
}

function markMongoUnavailable(): void {
  global.mongooseUnavailableUntil = Date.now() + MONGO_RETRY_COOLDOWN_MS;
}

export function getMongoConnectOptions(): mongoose.ConnectOptions {
  const isDev = process.env.NODE_ENV !== "production";
  return {
    dbName: DATABASE_NAME,
    bufferCommands: false,
    serverSelectionTimeoutMS: isDev ? 2500 : 10000,
    connectTimeoutMS: isDev ? 2500 : 10000,
  };
}

export function isMongoEnabled(): boolean {
  if (preferLocalJson()) return false;
  return Boolean(getMongoConnectionUri());
}

export async function connectMongoDB(): Promise<typeof mongoose | null> {
  const uri = getMongoConnectionUri();
  if (!uri || isMongoInCooldown()) return null;

  if (cached.conn) return cached.conn;

  try {
    if (!cached.promise) {
      cached.promise = mongoose.connect(uri, getMongoConnectOptions());
    }
    cached.conn = await cached.promise;
    global.mongooseUnavailableUntil = undefined;
    return cached.conn;
  } catch (error) {
    cached.promise = null;
    cached.conn = null;
    markMongoUnavailable();
    if (process.env.NODE_ENV !== "production") {
      console.warn(
        "MongoDB unavailable — using local JSON data. Set MONGODB_PREFER_JSON=true in .env.local to skip connection attempts.",
        error instanceof Error ? error.message : error
      );
    }
    return null;
  }
}
