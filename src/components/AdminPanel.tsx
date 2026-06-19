"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  LogOut,
  Save,
  Plus,
  Trash2,
  Stethoscope,
  Building2,
  Images,
  Briefcase,
  Check,
  LayoutDashboard,
  ExternalLink,
  Calendar,
  Search,
  Receipt,
  CalendarDays,
} from "lucide-react";
import type { HospitalContent, SeoSettings, ActivitiesOffersSettings } from "@/types";
import Icon from "@/components/Icon";
import AdminAppointmentsSection from "@/components/admin/AdminAppointmentsSection";
import AdminSeoSection from "@/components/admin/AdminSeoSection";
import AdminActivitiesOffersSection from "@/components/admin/AdminActivitiesOffersSection";
import GalleryImageUpload from "@/components/admin/GalleryImageUpload";
import { tryAuthLogin, logoutWithAuth } from "@/lib/api/auth";
import { saveSiteContent } from "@/lib/api/content";
import { isAdminLoggedIn, setAdminLoggedIn, clearAdminLoggedIn } from "@/lib/admin-session";
import DashboardLogin from "@/components/dashboard/DashboardLogin";
import DashboardSlidingSidebar from "@/components/dashboard/DashboardSlidingSidebar";
import DashboardTopBar from "@/components/dashboard/DashboardTopBar";
import DashboardMobileDrawer from "@/components/dashboard/DashboardMobileDrawer";
import { useDashboardDisplay } from "@/components/dashboard/useDashboardDisplay";
import { portalThemes } from "@/components/dashboard/portal-theme";

interface AdminPanelProps {
  initialContent: HospitalContent;
}

type PanelSection =
  | "appointments"
  | "doctors"
  | "departments"
  | "gallery"
  | "activities"
  | "services"
  | "seo";

const panelNav: {
  id: PanelSection;
  label: string;
  icon: typeof Stethoscope;
  color: string;
}[] = [
  { id: "appointments", label: "Appointments", icon: Calendar, color: "bg-orange-500" },
  { id: "doctors", label: "Doctors", icon: Stethoscope, color: "bg-green-500" },
  { id: "departments", label: "Departments", icon: Building2, color: "bg-purple-500" },
  { id: "gallery", label: "Gallery", icon: Images, color: "bg-pink-500" },
  { id: "activities", label: "Activities & Offers", icon: CalendarDays, color: "bg-amber-500" },
  { id: "services", label: "Services", icon: Briefcase, color: "bg-blue-500" },
  { id: "seo", label: "SEO Settings", icon: Search, color: "bg-teal-500" },
];

const departmentIcons = [
  "stethoscope",
  "baby",
  "heart",
  "bone",
  "ear",
  "sparkles",
  "smile",
  "activity",
  "building",
  "pill",
  "flask",
  "ambulance",
];

const serviceIcons = [
  "calendar",
  "phone",
  "clipboard",
  "flask",
  "building",
  "stethoscope",
  "heart-pulse",
  "pill",
];

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="label text-xs">{label}</label>
      {children}
    </div>
  );
}

export default function AdminPanel({ initialContent }: AdminPanelProps) {
  const [authenticated, setAuthenticated] = useState(false);
  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [content, setContent] = useState(initialContent);
  const [activeSection, setActiveSection] = useState<PanelSection>("appointments");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const display = useDashboardDisplay("admin");

  useEffect(() => {
    if (isAdminLoggedIn()) setAuthenticated(true);
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await tryAuthLogin({ ...loginForm, type: "admin" });
    if (ok) {
      setAdminLoggedIn();
      setAuthenticated(true);
    } else alert("Invalid credentials");
  };

  const handleLogout = async () => {
    try {
      await logoutWithAuth("admin");
    } catch {
      // Clear local session even if cookie request fails
    }
    clearAdminLoggedIn();
    setAuthenticated(false);
    setLoginForm({ username: "", password: "" });
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage("");
    const result = await saveSiteContent(content, { activitiesEditable: true });
    if (result.ok) {
      setMessage("Changes saved successfully!");
    } else {
      setMessage(result.error || "Failed to save. Check internet connection and try again.");
    }
    setSaving(false);
    setTimeout(() => setMessage(""), 5000);
  };

  const updateList = <T,>(key: keyof HospitalContent, value: T) => {
    setContent((prev) => ({ ...prev, [key]: value }));
  };

  const getCount = (id: PanelSection) => {
    switch (id) {
      case "doctors":
        return content.doctors.length;
      case "departments":
        return content.departments.length;
      case "gallery":
        return content.gallery.length;
      case "activities":
        return (content.dailyActivities?.length ?? 0) + (content.offers?.length ?? 0);
      case "services":
        return content.services?.length ?? 0;
      default:
        return null;
    }
  };

  const defaultSeo: SeoSettings = {
    metaTitle: `${content.header.hospitalName} | Caring For You, For Life`,
    metaDescription: content.hero.subtitle,
    keywords: "Aadarshini Hospital, Marandahalli",
    ogImage: content.hero.bannerImage,
  };

  const seo = content.seo || defaultSeo;

  const defaultActivitiesOffers: ActivitiesOffersSettings = {
    pageTitle: "Daily Activities & Offers",
    pageSubtitle: "Stay updated with our hospital programs and special health packages",
    activitiesHeading: "Daily Hospital Activities",
    offersHeading: "Special Offers & Health Packages",
  };

  const activitiesOffers = content.activitiesOffers ?? defaultActivitiesOffers;
  const dailyActivities = content.dailyActivities ?? [];
  const hospitalOffers = content.offers ?? [];

  if (!authenticated) {
    return (
      <DashboardLogin
        theme="admin"
        icon={LayoutDashboard}
        title="Website Admin Panel"
        subtitle="Manage appointments, doctors, gallery, activities, services & SEO"
        username={loginForm.username}
        password={loginForm.password}
        onUsernameChange={(v) => setLoginForm({ ...loginForm, username: v })}
        onPasswordChange={(v) => setLoginForm({ ...loginForm, password: v })}
        onSubmit={handleLogin}
        displayMenu={display.displayMenuProps}
        portalClassName={display.portalClassName}
        portalProps={display.portalProps}
      />
    );
  }

  const activeMeta = panelNav.find((n) => n.id === activeSection)!;
  const adminTheme = portalThemes.admin;

  return (
    <div
      className={`dashboard-shell min-h-screen flex flex-col ${adminTheme.pageBg} ${display.portalClassName}`}
      data-dash-text={display.portalProps["data-dash-text"]}
      data-dash-color={display.portalProps["data-dash-color"]}
    >
      <DashboardMobileDrawer
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        theme="admin"
        portalSubtitle="Website Administration"
        navItems={panelNav.map((n) => ({ ...n, count: getCount(n.id) }))}
        activeId={activeSection}
        onSelect={(id) => setActiveSection(id as PanelSection)}
        displaySettings={display.displayMenuProps}
        footer={
          <>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                handleLogout();
              }}
              className="w-full flex items-center justify-center gap-2 text-sm text-accent hover:bg-red-50 px-3 py-3 rounded-lg bg-white touch-manipulation min-h-11"
            >
              <LogOut className="w-4 h-4" /> Logout
            </button>
            <Link href="/editor" className="text-sm text-primary hover:underline flex items-center gap-1 px-1 py-2">
              <ExternalLink className="w-3.5 h-3.5" /> Full Website Editor
            </Link>
            <Link
              href="/management?section=billing-settings"
              className="text-sm text-secondary hover:underline flex items-center gap-1 px-1 py-2"
            >
              <Receipt className="w-3.5 h-3.5" /> Billing Settings →
            </Link>
            <Link href="/management" className="text-sm text-muted hover:text-primary flex items-center gap-1 px-1 py-2">
              <ExternalLink className="w-3.5 h-3.5" /> Medical Billing
            </Link>
            <Link href="/" target="_blank" className="text-sm text-muted hover:text-primary flex items-center gap-1 px-1 py-2">
              <ExternalLink className="w-3.5 h-3.5" /> View Website
            </Link>
          </>
        }
      />

      <div className="flex flex-1 min-h-0 min-w-0">
      <DashboardSlidingSidebar
        open={sidebarOpen}
        theme="admin"
        portalSubtitle="Website Administration"
        navItems={panelNav.map((n) => ({
          ...n,
          count: getCount(n.id),
        }))}
        activeId={activeSection}
        onSelect={(id) => setActiveSection(id as PanelSection)}
        footer={
          <>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 text-sm text-accent hover:bg-red-50 px-3 py-2.5 rounded-lg transition-colors bg-white min-h-11 touch-manipulation"
            >
              <LogOut className="w-4 h-4" /> Logout
            </button>
            <Link
              href="/editor"
              className="text-sm text-primary hover:underline flex items-center gap-1 px-1 py-1"
            >
              <ExternalLink className="w-3.5 h-3.5" /> Full Website Editor
            </Link>
            <Link
              href="/management?section=billing-settings"
              className="text-sm text-secondary hover:underline flex items-center gap-1 px-1 py-1"
            >
              <Receipt className="w-3.5 h-3.5" /> Billing Settings →
            </Link>
            <Link
              href="/management"
              className="text-sm text-muted hover:text-primary flex items-center gap-1 px-1 py-1"
            >
              <ExternalLink className="w-3.5 h-3.5" /> Medical Billing
            </Link>
            <Link
              href="/"
              target="_blank"
              className="text-sm text-muted hover:text-primary flex items-center gap-1 px-1 py-1"
            >
              <ExternalLink className="w-3.5 h-3.5" /> View Website
            </Link>
          </>
        }
      />

      <div className="flex-1 flex flex-col min-w-0">
        <DashboardTopBar
          theme="admin"
          sectionTitle={activeMeta.label}
          sectionSubtitle={`Add, edit, or remove ${activeMeta.label.toLowerCase()}`}
          brandNameSize="topbarLg"
          sectionIcon={activeMeta.icon}
          sectionColor={activeMeta.color}
          menuItems={panelNav}
          activeMenuId={activeSection}
          onMenuSelect={(id) => setActiveSection(id as PanelSection)}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          sideNav
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen((v) => !v)}
          displaySettings={display.displayMenuProps}
          actions={
            <>
              {message && (
                <span className="text-emerald-100 text-xs sm:text-sm font-medium flex items-center gap-1 bg-white/15 px-2 sm:px-3 py-2 rounded-lg max-w-[140px] sm:max-w-none truncate">
                  <Check className="w-4 h-4 shrink-0" /> <span className="truncate">{message}</span>
                </span>
              )}
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-1.5 text-sm bg-white text-teal-800 hover:bg-teal-50 active:bg-teal-100 px-3 sm:px-4 py-2.5 rounded-lg font-semibold shadow-md min-h-11 touch-manipulation"
              >
                <Save className="w-4 h-4" />
                {saving ? "Saving..." : "Save"}
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-1.5 text-sm bg-white/15 hover:bg-white/25 active:bg-white/30 px-3 sm:px-4 py-2.5 rounded-lg min-h-11 touch-manipulation border border-white/20"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          }
        />

        <main className="flex-1 overflow-x-hidden overflow-y-auto dashboard-main scroll-smooth">
          {activeSection === "appointments" && <AdminAppointmentsSection />}

          {activeSection === "seo" && (
            <AdminSeoSection
              seo={seo}
              onChange={(next) => setContent((prev) => ({ ...prev, seo: next }))}
            />
          )}

          {activeSection === "doctors" && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <p className="text-sm text-muted">
                  {content.doctors.length} doctor(s) listed
                </p>
                <button
                  type="button"
                  onClick={() =>
                    updateList("doctors", [
                      ...content.doctors,
                      {
                        id: `doc-${Date.now()}`,
                        name: "Dr. New Doctor",
                        photo: "/images/doctor-placeholder.jpg",
                        qualification: "MBBS",
                        experience: "5+ Years",
                        specialization: "General Medicine",
                        departmentId: content.departments[0]?.id || "dept-1",
                      },
                    ])
                  }
                  className="btn-primary text-sm py-2"
                >
                  <Plus className="w-4 h-4" /> Add Doctor
                </button>
              </div>
              <div className="grid gap-4">
                {content.doctors.map((doctor, i) => (
                  <div key={doctor.id} className="card">
                    <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                      <h3 className="font-bold text-primary-dark flex items-center gap-2">
                        <Stethoscope className="w-4 h-4" />
                        {doctor.name || `Doctor ${i + 1}`}
                      </h3>
                      <button
                        type="button"
                        onClick={() =>
                          updateList(
                            "doctors",
                            content.doctors.filter((_, j) => j !== i)
                          )
                        }
                        className="text-accent hover:bg-red-50 p-2 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      <Field label="Full Name">
                        <input
                          className="input-field"
                          value={doctor.name}
                          onChange={(e) => {
                            const arr = [...content.doctors];
                            arr[i] = { ...arr[i], name: e.target.value };
                            updateList("doctors", arr);
                          }}
                        />
                      </Field>
                      <Field label="Department">
                        <select
                          className="input-field"
                          value={doctor.departmentId}
                          onChange={(e) => {
                            const arr = [...content.doctors];
                            arr[i] = { ...arr[i], departmentId: e.target.value };
                            updateList("doctors", arr);
                          }}
                        >
                          {content.departments.map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.name}
                            </option>
                          ))}
                        </select>
                      </Field>
                      <Field label="Photo URL">
                        <input
                          className="input-field"
                          value={doctor.photo}
                          onChange={(e) => {
                            const arr = [...content.doctors];
                            arr[i] = { ...arr[i], photo: e.target.value };
                            updateList("doctors", arr);
                          }}
                        />
                      </Field>
                      <Field label="Qualification">
                        <input
                          className="input-field"
                          value={doctor.qualification}
                          onChange={(e) => {
                            const arr = [...content.doctors];
                            arr[i] = { ...arr[i], qualification: e.target.value };
                            updateList("doctors", arr);
                          }}
                        />
                      </Field>
                      <Field label="Experience">
                        <input
                          className="input-field"
                          value={doctor.experience}
                          onChange={(e) => {
                            const arr = [...content.doctors];
                            arr[i] = { ...arr[i], experience: e.target.value };
                            updateList("doctors", arr);
                          }}
                        />
                      </Field>
                      <Field label="Specialization">
                        <input
                          className="input-field"
                          value={doctor.specialization}
                          onChange={(e) => {
                            const arr = [...content.doctors];
                            arr[i] = { ...arr[i], specialization: e.target.value };
                            updateList("doctors", arr);
                          }}
                        />
                      </Field>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeSection === "departments" && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <p className="text-sm text-muted">
                  {content.departments.length} department(s)
                </p>
                <button
                  type="button"
                  onClick={() =>
                    updateList("departments", [
                      ...content.departments,
                      {
                        id: `dept-${Date.now()}`,
                        name: "New Department",
                        description: "Department description",
                        icon: "stethoscope",
                      },
                    ])
                  }
                  className="btn-primary text-sm py-2"
                >
                  <Plus className="w-4 h-4" /> Add Department
                </button>
              </div>
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {content.departments.map((dept, i) => (
                  <div key={dept.id} className="card">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary-light rounded-lg flex items-center justify-center">
                          <Icon name={dept.icon} className="w-5 h-5 text-primary" />
                        </div>
                        <h3 className="font-bold">{dept.name}</h3>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          updateList(
                            "departments",
                            content.departments.filter((_, j) => j !== i)
                          )
                        }
                        className="text-accent hover:bg-red-50 p-2 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="space-y-3">
                      <Field label="Name">
                        <input
                          className="input-field"
                          value={dept.name}
                          onChange={(e) => {
                            const arr = [...content.departments];
                            arr[i] = { ...arr[i], name: e.target.value };
                            updateList("departments", arr);
                          }}
                        />
                      </Field>
                      <Field label="Description">
                        <textarea
                          className="input-field min-h-20"
                          value={dept.description}
                          onChange={(e) => {
                            const arr = [...content.departments];
                            arr[i] = { ...arr[i], description: e.target.value };
                            updateList("departments", arr);
                          }}
                        />
                      </Field>
                      <Field label="Icon">
                        <select
                          className="input-field"
                          value={dept.icon}
                          onChange={(e) => {
                            const arr = [...content.departments];
                            arr[i] = { ...arr[i], icon: e.target.value };
                            updateList("departments", arr);
                          }}
                        >
                          {departmentIcons.map((icon) => (
                            <option key={icon} value={icon}>
                              {icon}
                            </option>
                          ))}
                        </select>
                      </Field>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeSection === "gallery" && (
            <div className="space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-3">
                <p className="text-sm text-muted">
                  {content.gallery.length} gallery item(s)
                </p>
                <div className="flex flex-wrap gap-2">
                  <GalleryImageUpload
                    onUploaded={(url) =>
                      updateList("gallery", [
                        ...content.gallery,
                        {
                          id: `gal-${Date.now()}`,
                          title: "Hospital Photo",
                          image: url,
                          category: "hospital" as const,
                          type: "image" as const,
                        },
                      ])
                    }
                  />
                  <button
                  type="button"
                  onClick={() =>
                    updateList("gallery", [
                      ...content.gallery,
                      {
                        id: `gal-${Date.now()}`,
                        title: "New Image",
                        image: "/images/gallery-placeholder.jpg",
                        category: "hospital" as const,
                        type: "image" as const,
                      },
                    ])
                  }
                  className="btn-primary text-sm py-2"
                >
                  <Plus className="w-4 h-4" /> Add Image
                </button>
                </div>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {content.gallery.map((item, i) => (
                  <div key={item.id} className="card overflow-hidden">
                    <div className="relative h-40 -mx-6 -mt-6 mb-4 bg-slate-100 overflow-hidden">
                      {item.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.image}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="flex items-center justify-center h-full text-muted text-sm">
                          No image
                        </div>
                      )}
                    </div>
                    <div className="flex justify-between items-start mb-3">
                      <h3 className="font-bold text-sm">{item.title}</h3>
                      <button
                        type="button"
                        onClick={() =>
                          updateList(
                            "gallery",
                            content.gallery.filter((_, j) => j !== i)
                          )
                        }
                        className="text-accent hover:bg-red-50 p-1.5 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="space-y-3">
                      <Field label="Title">
                        <input
                          className="input-field"
                          value={item.title}
                          onChange={(e) => {
                            const arr = [...content.gallery];
                            arr[i] = { ...arr[i], title: e.target.value };
                            updateList("gallery", arr);
                          }}
                        />
                      </Field>
                      <Field label="Image URL">
                        <input
                          className="input-field"
                          value={item.image}
                          onChange={(e) => {
                            const arr = [...content.gallery];
                            arr[i] = { ...arr[i], image: e.target.value };
                            updateList("gallery", arr);
                          }}
                        />
                      </Field>
                      <GalleryImageUpload
                        onUploaded={(url) => {
                          const arr = [...content.gallery];
                          arr[i] = { ...arr[i], image: url };
                          updateList("gallery", arr);
                        }}
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <Field label="Category">
                          <select
                            className="input-field"
                            value={item.category}
                            onChange={(e) => {
                              const arr = [...content.gallery];
                              arr[i] = {
                                ...arr[i],
                                category: e.target.value as
                                  | "hospital"
                                  | "doctors"
                                  | "events"
                                  | "videos",
                              };
                              updateList("gallery", arr);
                            }}
                          >
                            <option value="hospital">Hospital</option>
                            <option value="doctors">Doctors</option>
                            <option value="events">Events</option>
                            <option value="videos">Videos</option>
                          </select>
                        </Field>
                        <Field label="Type">
                          <select
                            className="input-field"
                            value={item.type}
                            onChange={(e) => {
                              const arr = [...content.gallery];
                              arr[i] = {
                                ...arr[i],
                                type: e.target.value as "image" | "video",
                              };
                              updateList("gallery", arr);
                            }}
                          >
                            <option value="image">Image</option>
                            <option value="video">Video</option>
                          </select>
                        </Field>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeSection === "activities" && (
            <>
              <p className="text-sm text-muted bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 mb-4">
                Daily activities and offers can only be edited here in the Admin Panel.
                Other editors cannot change this section.
              </p>
              <AdminActivitiesOffersSection
                settings={activitiesOffers}
                dailyActivities={dailyActivities}
                offers={hospitalOffers}
                onSettingsChange={(next) =>
                  setContent((prev) => ({ ...prev, activitiesOffers: next }))
                }
                onActivitiesChange={(next) =>
                  setContent((prev) => ({ ...prev, dailyActivities: next }))
                }
                onOffersChange={(next) =>
                  setContent((prev) => ({ ...prev, offers: next }))
                }
              />
            </>
          )}

          {activeSection === "services" && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <p className="text-sm text-muted">
                  {(content.services?.length ?? 0)} service(s)
                </p>
                <button
                  type="button"
                  onClick={() =>
                    updateList("services", [
                      ...(content.services || []),
                      {
                        id: `svc-${Date.now()}`,
                        title: "New Service",
                        description: "Service description",
                        href: "/services",
                        icon: "stethoscope",
                      },
                    ])
                  }
                  className="btn-primary text-sm py-2"
                >
                  <Plus className="w-4 h-4" /> Add Service
                </button>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                {(content.services || []).map((service, i) => (
                  <div key={service.id} className="card">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                          <Icon name={service.icon} className="w-5 h-5 text-blue-600" />
                        </div>
                        <h3 className="font-bold">{service.title}</h3>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          updateList(
                            "services",
                            (content.services || []).filter((_, j) => j !== i)
                          )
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
                          value={service.title}
                          onChange={(e) => {
                            const arr = [...(content.services || [])];
                            arr[i] = { ...arr[i], title: e.target.value };
                            updateList("services", arr);
                          }}
                        />
                      </Field>
                      <Field label="Description">
                        <textarea
                          className="input-field min-h-16"
                          value={service.description}
                          onChange={(e) => {
                            const arr = [...(content.services || [])];
                            arr[i] = { ...arr[i], description: e.target.value };
                            updateList("services", arr);
                          }}
                        />
                      </Field>
                      <Field label="Link URL">
                        <input
                          className="input-field"
                          value={service.href}
                          onChange={(e) => {
                            const arr = [...(content.services || [])];
                            arr[i] = { ...arr[i], href: e.target.value };
                            updateList("services", arr);
                          }}
                          placeholder="/appointment or tel:7010096929"
                        />
                      </Field>
                      <Field label="Icon">
                        <select
                          className="input-field"
                          value={service.icon}
                          onChange={(e) => {
                            const arr = [...(content.services || [])];
                            arr[i] = { ...arr[i], icon: e.target.value };
                            updateList("services", arr);
                          }}
                        >
                          {serviceIcons.map((icon) => (
                            <option key={icon} value={icon}>
                              {icon}
                            </option>
                          ))}
                        </select>
                      </Field>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
      </div>
    </div>
  );
}
