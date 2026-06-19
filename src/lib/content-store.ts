import fs from "fs/promises";
import path from "path";
import type { HospitalContent } from "@/types";
import {
  connectMongoDB,
  isMongoEnabled,
  preferLocalJson,
} from "@/lib/mongodb";
import { getSiteContentModel } from "@/lib/models/SiteContent";

const DATA_DIR = path.join(process.cwd(), "data");
const CONTENT_KEY = "main";
const CONTENT_CACHE_TTL_MS = 60_000;

let memoryCache: { content: HospitalContent; at: number } | null = null;

async function readContentFile(): Promise<HospitalContent> {
  const filePath = path.join(DATA_DIR, "content.json");
  const data = await fs.readFile(filePath, "utf-8");
  return JSON.parse(data) as HospitalContent;
}

async function writeContentFile(content: HospitalContent): Promise<void> {
  const filePath = path.join(DATA_DIR, "content.json");
  await fs.writeFile(filePath, JSON.stringify(content, null, 2), "utf-8");
}

function getCachedContent(): HospitalContent | null {
  if (!memoryCache) return null;
  if (Date.now() - memoryCache.at > CONTENT_CACHE_TTL_MS) {
    memoryCache = null;
    return null;
  }
  return memoryCache.content;
}

function setCachedContent(content: HospitalContent): void {
  memoryCache = { content, at: Date.now() };
}

export function clearContentCache(): void {
  memoryCache = null;
}

export async function getContentStorageMode(): Promise<"mongodb" | "json"> {
  if (preferLocalJson() || !isMongoEnabled()) return "json";
  const conn = await connectMongoDB();
  return conn ? "mongodb" : "json";
}

export async function loadContent(): Promise<HospitalContent> {
  const cached = getCachedContent();
  if (cached) return cached;

  if (isMongoEnabled()) {
    const conn = await connectMongoDB();
    if (conn) {
      try {
        const Model = getSiteContentModel();
        const doc = await Model.findOne({ key: CONTENT_KEY }).lean();
        if (doc?.data) {
          const content = doc.data as HospitalContent;
          setCachedContent(content);
          return content;
        }
      } catch (error) {
        if (process.env.NODE_ENV !== "production") {
          console.warn("MongoDB content read failed, using content.json:", error);
        }
      }
    }
  }

  const content = await readContentFile();
  setCachedContent(content);
  return content;
}

export async function persistContent(content: HospitalContent): Promise<void> {
  clearContentCache();

  if (isMongoEnabled()) {
    const conn = await connectMongoDB();
    if (conn) {
      const Model = getSiteContentModel();
      await Model.findOneAndUpdate(
        { key: CONTENT_KEY },
        {
          key: CONTENT_KEY,
          data: content,
          updatedAt: new Date().toISOString(),
        },
        { upsert: true, new: true }
      );
      setCachedContent(content);
      return;
    }

    if (process.env.VERCEL) {
      throw new Error(
        "Cannot save on live site without MongoDB. Add MONGODB_URI in Vercel → Settings → Environment Variables, then redeploy."
      );
    }

    await writeContentFile(content);
    setCachedContent(content);
    return;
  }

  if (process.env.VERCEL) {
    throw new Error(
      "Cannot save on live site without MongoDB. Add MONGODB_URI in Vercel → Settings → Environment Variables, then redeploy."
    );
  }

  await writeContentFile(content);
  setCachedContent(content);
}
