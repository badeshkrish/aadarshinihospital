"use client";

import { Plus, Trash2, CalendarDays, Tag } from "lucide-react";
import Icon from "@/components/Icon";
import type {
  ActivitiesOffersSettings,
  DailyActivity,
  HospitalOffer,
} from "@/types";

const activityIcons = [
  "stethoscope",
  "baby",
  "heart",
  "activity",
  "building",
  "pill",
  "flask",
  "heart-pulse",
  "ambulance",
  "clipboard",
];

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="label text-xs">{label}</label>
      {children}
    </div>
  );
}

interface AdminActivitiesOffersSectionProps {
  settings: ActivitiesOffersSettings;
  dailyActivities: DailyActivity[];
  offers: HospitalOffer[];
  onSettingsChange: (settings: ActivitiesOffersSettings) => void;
  onActivitiesChange: (activities: DailyActivity[]) => void;
  onOffersChange: (offers: HospitalOffer[]) => void;
}

export default function AdminActivitiesOffersSection({
  settings,
  dailyActivities,
  offers,
  onSettingsChange,
  onActivitiesChange,
  onOffersChange,
}: AdminActivitiesOffersSectionProps) {
  return (
    <div className="space-y-8">
      <div className="card bg-primary-light/40 border-primary/20">
        <h3 className="font-bold text-lg mb-4">Page Settings</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Page Title">
            <input
              className="input-field"
              value={settings.pageTitle}
              onChange={(e) =>
                onSettingsChange({ ...settings, pageTitle: e.target.value })
              }
            />
          </Field>
          <Field label="Page Subtitle">
            <input
              className="input-field"
              value={settings.pageSubtitle}
              onChange={(e) =>
                onSettingsChange({ ...settings, pageSubtitle: e.target.value })
              }
            />
          </Field>
          <Field label="Activities Section Heading">
            <input
              className="input-field"
              value={settings.activitiesHeading}
              onChange={(e) =>
                onSettingsChange({ ...settings, activitiesHeading: e.target.value })
              }
            />
          </Field>
          <Field label="Offers Section Heading">
            <input
              className="input-field"
              value={settings.offersHeading}
              onChange={(e) =>
                onSettingsChange({ ...settings, offersHeading: e.target.value })
              }
            />
          </Field>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <div>
            <h3 className="font-bold text-lg flex items-center gap-2">
              <CalendarDays className="w-5 h-5 text-primary" />
              Daily Activities
            </h3>
            <p className="text-sm text-muted">
              {dailyActivities.filter((a) => a.isActive).length} active of{" "}
              {dailyActivities.length} total
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onActivitiesChange([
                ...dailyActivities,
                {
                  id: `act-${Date.now()}`,
                  title: "New Activity",
                  description: "Activity description",
                  schedule: "Mon – Sat · 9:30 AM – 6:00 PM",
                  icon: "stethoscope",
                  isActive: true,
                },
              ])
            }
            className="btn-primary text-sm py-2"
          >
            <Plus className="w-4 h-4" /> Add Activity
          </button>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          {dailyActivities.map((activity, i) => (
            <div
              key={activity.id}
              className={`card ${!activity.isActive ? "opacity-60" : ""}`}
            >
              <div className="flex items-start justify-between gap-3 mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary-light rounded-lg flex items-center justify-center">
                    <Icon name={activity.icon} className="w-5 h-5 text-primary" />
                  </div>
                  <h4 className="font-bold">{activity.title}</h4>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onActivitiesChange(dailyActivities.filter((_, j) => j !== i))
                  }
                  className="text-accent hover:bg-red-50 p-2 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-3">
                <Field label="Title">
                  <input
                    className="input-field"
                    value={activity.title}
                    onChange={(e) => {
                      const arr = [...dailyActivities];
                      arr[i] = { ...arr[i], title: e.target.value };
                      onActivitiesChange(arr);
                    }}
                  />
                </Field>
                <Field label="Schedule">
                  <input
                    className="input-field"
                    value={activity.schedule}
                    onChange={(e) => {
                      const arr = [...dailyActivities];
                      arr[i] = { ...arr[i], schedule: e.target.value };
                      onActivitiesChange(arr);
                    }}
                  />
                </Field>
                <Field label="Description">
                  <textarea
                    className="input-field min-h-20"
                    value={activity.description}
                    onChange={(e) => {
                      const arr = [...dailyActivities];
                      arr[i] = { ...arr[i], description: e.target.value };
                      onActivitiesChange(arr);
                    }}
                  />
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Icon">
                    <select
                      className="input-field"
                      value={activity.icon}
                      onChange={(e) => {
                        const arr = [...dailyActivities];
                        arr[i] = { ...arr[i], icon: e.target.value };
                        onActivitiesChange(arr);
                      }}
                    >
                      {activityIcons.map((icon) => (
                        <option key={icon} value={icon}>
                          {icon}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Status">
                    <select
                      className="input-field"
                      value={activity.isActive ? "active" : "hidden"}
                      onChange={(e) => {
                        const arr = [...dailyActivities];
                        arr[i] = {
                          ...arr[i],
                          isActive: e.target.value === "active",
                        };
                        onActivitiesChange(arr);
                      }}
                    >
                      <option value="active">Active (visible)</option>
                      <option value="hidden">Hidden</option>
                    </select>
                  </Field>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <div>
            <h3 className="font-bold text-lg flex items-center gap-2">
              <Tag className="w-5 h-5 text-secondary" />
              Special Offers
            </h3>
            <p className="text-sm text-muted">
              {offers.filter((o) => o.isActive).length} active of {offers.length}{" "}
              total
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onOffersChange([
                ...offers,
                {
                  id: `off-${Date.now()}`,
                  title: "New Offer",
                  description: "Offer description",
                  discountLabel: "10% OFF",
                  validUntil: "31 Dec 2026",
                  terms: "Terms and conditions apply.",
                  isActive: true,
                  featured: false,
                },
              ])
            }
            className="btn-secondary text-sm py-2"
          >
            <Plus className="w-4 h-4" /> Add Offer
          </button>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          {offers.map((offer, i) => (
            <div key={offer.id} className={`card ${!offer.isActive ? "opacity-60" : ""}`}>
              <div className="flex items-start justify-between gap-3 mb-4">
                <div>
                  <span className="inline-block bg-secondary text-white text-xs font-bold px-2 py-1 rounded mb-2">
                    {offer.discountLabel}
                  </span>
                  <h4 className="font-bold">{offer.title}</h4>
                </div>
                <button
                  type="button"
                  onClick={() => onOffersChange(offers.filter((_, j) => j !== i))}
                  className="text-accent hover:bg-red-50 p-2 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-3">
                <Field label="Title">
                  <input
                    className="input-field"
                    value={offer.title}
                    onChange={(e) => {
                      const arr = [...offers];
                      arr[i] = { ...arr[i], title: e.target.value };
                      onOffersChange(arr);
                    }}
                  />
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Discount Label">
                    <input
                      className="input-field"
                      value={offer.discountLabel}
                      onChange={(e) => {
                        const arr = [...offers];
                        arr[i] = { ...arr[i], discountLabel: e.target.value };
                        onOffersChange(arr);
                      }}
                    />
                  </Field>
                  <Field label="Valid Until">
                    <input
                      className="input-field"
                      value={offer.validUntil}
                      onChange={(e) => {
                        const arr = [...offers];
                        arr[i] = { ...arr[i], validUntil: e.target.value };
                        onOffersChange(arr);
                      }}
                    />
                  </Field>
                </div>
                <Field label="Description">
                  <textarea
                    className="input-field min-h-20"
                    value={offer.description}
                    onChange={(e) => {
                      const arr = [...offers];
                      arr[i] = { ...arr[i], description: e.target.value };
                      onOffersChange(arr);
                    }}
                  />
                </Field>
                <Field label="Terms">
                  <textarea
                    className="input-field min-h-16"
                    value={offer.terms}
                    onChange={(e) => {
                      const arr = [...offers];
                      arr[i] = { ...arr[i], terms: e.target.value };
                      onOffersChange(arr);
                    }}
                  />
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Status">
                    <select
                      className="input-field"
                      value={offer.isActive ? "active" : "hidden"}
                      onChange={(e) => {
                        const arr = [...offers];
                        arr[i] = {
                          ...arr[i],
                          isActive: e.target.value === "active",
                        };
                        onOffersChange(arr);
                      }}
                    >
                      <option value="active">Active (visible)</option>
                      <option value="hidden">Hidden</option>
                    </select>
                  </Field>
                  <Field label="Featured">
                    <select
                      className="input-field"
                      value={offer.featured ? "yes" : "no"}
                      onChange={(e) => {
                        const arr = [...offers];
                        arr[i] = {
                          ...arr[i],
                          featured: e.target.value === "yes",
                        };
                        onOffersChange(arr);
                      }}
                    >
                      <option value="yes">Featured highlight</option>
                      <option value="no">Standard</option>
                    </select>
                  </Field>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
