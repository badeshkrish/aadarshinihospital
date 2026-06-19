"use client";

import type { SeoSettings } from "@/types";

interface AdminSeoSectionProps {
  seo: SeoSettings;
  onChange: (seo: SeoSettings) => void;
}

export default function AdminSeoSection({ seo, onChange }: AdminSeoSectionProps) {
  return (
    <div className="max-w-3xl space-y-4">
      <div className="card bg-blue-50 border-blue-200">
        <h3 className="font-bold text-blue-900 mb-2">Google SEO Settings</h3>
        <p className="text-sm text-blue-800">
          Edit meta title and description for better Google ranking. Changes apply
          to the homepage and search engine previews. Sitemap: /sitemap.xml
        </p>
      </div>

      <div className="card space-y-4">
        <div>
          <label className="label text-xs">Meta Title (Google search title)</label>
          <input
            className="input-field"
            value={seo.metaTitle}
            onChange={(e) => onChange({ ...seo, metaTitle: e.target.value })}
            placeholder="Hospital Name | Best Hospital in City"
          />
          <p className="text-xs text-muted mt-1">{seo.metaTitle.length}/60 chars recommended</p>
        </div>
        <div>
          <label className="label text-xs">Meta Description</label>
          <textarea
            className="input-field min-h-24"
            value={seo.metaDescription}
            onChange={(e) =>
              onChange({ ...seo, metaDescription: e.target.value })
            }
            placeholder="Describe your hospital for Google search results..."
          />
          <p className="text-xs text-muted mt-1">
            {seo.metaDescription.length}/160 chars recommended
          </p>
        </div>
        <div>
          <label className="label text-xs">Keywords (comma separated)</label>
          <textarea
            className="input-field min-h-20"
            value={seo.keywords}
            onChange={(e) => onChange({ ...seo, keywords: e.target.value })}
          />
        </div>
        <div>
          <label className="label text-xs">Social Share Image URL</label>
          <input
            className="input-field"
            value={seo.ogImage}
            onChange={(e) => onChange({ ...seo, ogImage: e.target.value })}
            placeholder="/images/hospital-hero-banner-hd.jpg"
          />
        </div>
      </div>
    </div>
  );
}
