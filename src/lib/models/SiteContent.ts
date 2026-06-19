import mongoose, { Schema, type Model } from "mongoose";
import type { HospitalContent } from "@/types";

export interface SiteContentDocument {
  key: string;
  data: HospitalContent;
  updatedAt: string;
}

const SiteContentSchema = new Schema<SiteContentDocument>(
  {
    key: { type: String, required: true, unique: true, default: "main" },
    data: { type: Schema.Types.Mixed, required: true },
    updatedAt: { type: String, required: true },
  },
  { collection: "site_content" }
);

export function getSiteContentModel(): Model<SiteContentDocument> {
  return (
    (mongoose.models.SiteContent as Model<SiteContentDocument>) ||
    mongoose.model<SiteContentDocument>("SiteContent", SiteContentSchema)
  );
}
