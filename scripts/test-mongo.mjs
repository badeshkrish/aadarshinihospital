import dns from "node:dns";
import fs from "fs";
import mongoose from "mongoose";

dns.setDefaultResultOrder("ipv4first");

const envPath = ".env.local";
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const value = trimmed.slice(eq + 1).trim();
    if (!process.env[key]) process.env[key] = value;
  }
}

const uri =
  process.env.MONGODB_DIRECT_URI?.trim() ||
  process.env.MONGODB_URI?.trim();
const dbName = process.env.DATABASE_NAME || "aadarshini_hospital";

if (!uri) {
  console.error("Set MONGODB_URI or MONGODB_DIRECT_URI in .env.local");
  process.exit(1);
}

console.log("Using:", process.env.MONGODB_DIRECT_URI ? "MONGODB_DIRECT_URI" : "MONGODB_URI");
console.log("Database:", dbName);
console.log("Connecting...");

try {
  await mongoose.connect(uri, {
    dbName,
    bufferCommands: false,
    serverSelectionTimeoutMS: 15000,
  });
  console.log("SUCCESS: connected to", mongoose.connection.db?.databaseName);
  const collections = await mongoose.connection.db.listCollections().toArray();
  console.log("Collections:", collections.map((c) => c.name).join(", ") || "(none yet)");
  await mongoose.disconnect();
} catch (error) {
  console.error("FAILED:", error.message);
  console.error("\nChecklist:");
  console.error("1. MongoDB Atlas → Network Access → add your IP (or 0.0.0.0/0 for testing)");
  console.error("2. Atlas → Connect → copy Standard connection string into MONGODB_DIRECT_URI");
  console.error("3. Confirm username/password in Database Access");
  process.exit(1);
}
