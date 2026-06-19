"use client";

import { useState, useEffect } from "react";
import {
  LogOut, Save, Plus, Trash2, ArrowLeft, Layout, Image as ImageIcon,
  Info, Building2, Stethoscope, HeartPulse, MessageSquare, Images,
  Phone, PanelBottom, Pencil, Check, LayoutDashboard, ExternalLink, Receipt,
} from "lucide-react";
import Link from "next/link";
import type { HospitalContent } from "@/types";
import { tryAuthLogin, logoutWithAuth } from "@/lib/api/auth";
import { saveSiteContent } from "@/lib/api/content";
import { isAdminLoggedIn, setAdminLoggedIn, clearAdminLoggedIn } from "@/lib/admin-session";
import DashboardLogin from "@/components/dashboard/DashboardLogin";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import DashboardTopBar from "@/components/dashboard/DashboardTopBar";
import DashboardMobileDrawer from "@/components/dashboard/DashboardMobileDrawer";
import { portalThemes } from "@/components/dashboard/portal-theme";

interface AdminCMSProps {
  initialContent: HospitalContent;
}

const sectionTiles = [
  { id: "header", label: "Header", desc: "Logo, nav menu, emergency", icon: Layout, color: "bg-blue-500" },
  { id: "hero", label: "Hero Banner", desc: "Banner image & tagline", icon: ImageIcon, color: "bg-teal-500" },
  { id: "about", label: "About Us", desc: "Vision, mission, chairman", icon: Info, color: "bg-indigo-500" },
  { id: "departments", label: "Departments", desc: "Medical departments", icon: Building2, color: "bg-purple-500" },
  { id: "doctors", label: "Doctors", desc: "Doctor profiles", icon: Stethoscope, color: "bg-green-500" },
  { id: "facilities", label: "Facilities", desc: "Hospital facilities", icon: HeartPulse, color: "bg-cyan-500" },
  { id: "testimonials", label: "Testimonials", desc: "Patient reviews", icon: MessageSquare, color: "bg-amber-500" },
  { id: "gallery", label: "Gallery", desc: "Photos & events", icon: Images, color: "bg-pink-500" },
  { id: "contact", label: "Contact", desc: "Address, phone, email", icon: Phone, color: "bg-orange-500" },
  { id: "footer", label: "Footer", desc: "Links & copyright", icon: PanelBottom, color: "bg-slate-600" },
];

function EditTile({
  title,
  children,
  onDelete,
  className = "",
}: {
  title: string;
  children: React.ReactNode;
  onDelete?: () => void;
  className?: string;
}) {
  return (
    <div className={`bg-white rounded-xl border-2 border-border shadow-sm hover:border-primary hover:shadow-md transition-all p-4 ${className}`}>
      <div className="flex items-center justify-between mb-3 pb-2 border-b border-border">
        <h3 className="font-semibold text-sm text-primary-dark flex items-center gap-2">
          <Pencil className="w-3.5 h-3.5" /> {title}
        </h3>
        {onDelete && (
          <button onClick={onDelete} className="text-accent hover:bg-red-50 p-1.5 rounded-lg transition-colors">
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="label text-xs">{label}</label>
      {children}
    </div>
  );
}

export default function AdminCMS({ initialContent }: AdminCMSProps) {
  const [authenticated, setAuthenticated] = useState(false);
  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [content, setContent] = useState(initialContent);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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
    const result = await saveSiteContent(content);
    setMessage(
      result.ok
        ? "Saved successfully!"
        : result.error || "Failed to save. Check connection and try again."
    );
    setSaving(false);
    setTimeout(() => setMessage(""), 5000);
  };

  const updateField = (path: string, value: unknown) => {
    setContent((prev) => {
      const newContent = JSON.parse(JSON.stringify(prev));
      const keys = path.split(".");
      let obj: Record<string, unknown> = newContent;
      for (let i = 0; i < keys.length - 1; i++) {
        obj = obj[keys[i]] as Record<string, unknown>;
      }
      obj[keys[keys.length - 1]] = value;
      return newContent;
    });
  };

  const getItemCount = (id: string) => {
    switch (id) {
      case "departments": return content.departments.length;
      case "doctors": return content.doctors.length;
      case "facilities": return content.facilities.length;
      case "testimonials": return content.testimonials.length;
      case "gallery": return content.gallery.length;
      case "header": return content.header.navItems.length;
      default: return null;
    }
  };

  if (!authenticated) {
    return (
      <DashboardLogin
        theme="editor"
        icon={LayoutDashboard}
        title="Website Tile Editor"
        subtitle="Edit header, hero, doctors, gallery, contact & more"
        username={loginForm.username}
        password={loginForm.password}
        onUsernameChange={(v) => setLoginForm({ ...loginForm, username: v })}
        onPasswordChange={(v) => setLoginForm({ ...loginForm, password: v })}
        onSubmit={handleLogin}
      />
    );
  }

  const activeMeta = sectionTiles.find((s) => s.id === activeSection);
  const editorTheme = portalThemes.editor;
  const sidebarNav = sectionTiles.map((t) => ({
    id: t.id,
    label: t.label,
    icon: t.icon,
    color: t.color,
    count: getItemCount(t.id),
  }));

  return (
    <div className={`min-h-screen flex ${editorTheme.pageBg}`}>
      <DashboardMobileDrawer
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        theme="editor"
        portalSubtitle="Website Content Editor"
        navItems={sidebarNav}
        activeId={activeSection ?? ""}
        onSelect={(id) => setActiveSection(id)}
        footer={
          <>
            <button
              type="button"
              onClick={() => {
                setActiveSection(null);
                setMobileMenuOpen(false);
              }}
              className="w-full text-sm text-violet-700 hover:bg-violet-50 px-3 py-3 rounded-lg flex items-center gap-1 bg-white touch-manipulation min-h-11"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> All Sections
            </button>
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
            <Link href="/admin" className="text-sm text-primary hover:underline flex items-center gap-1 px-1 py-2">
              <ExternalLink className="w-3.5 h-3.5" /> Admin Panel
            </Link>
            <Link href="/management" className="text-sm text-secondary hover:underline flex items-center gap-1 px-1 py-2">
              <Receipt className="w-3.5 h-3.5" /> Billing System
            </Link>
            <Link href="/" target="_blank" className="text-sm text-muted hover:text-primary flex items-center gap-1 px-1 py-2">
              <ExternalLink className="w-3.5 h-3.5" /> View Website
            </Link>
          </>
        }
      />
      <DashboardSidebar
        theme="editor"
        portalSubtitle="Website Content Editor"
        navItems={sidebarNav}
        activeId={activeSection ?? ""}
        onSelect={(id) => setActiveSection(id)}
        footer={
          <>
            <button
              type="button"
              onClick={() => setActiveSection(null)}
              className="w-full text-sm text-violet-700 hover:bg-violet-50 px-3 py-2 rounded-lg flex items-center gap-1 bg-white"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> All Sections
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 text-sm text-accent hover:bg-red-50 px-3 py-2.5 rounded-lg transition-colors bg-white"
            >
              <LogOut className="w-4 h-4" /> Logout
            </button>
            <Link href="/admin" className="text-sm text-primary hover:underline flex items-center gap-1 px-1">
              <ExternalLink className="w-3.5 h-3.5" /> Admin Panel
            </Link>
            <Link href="/management" className="text-sm text-secondary hover:underline flex items-center gap-1 px-1">
              <Receipt className="w-3.5 h-3.5" /> Billing System
            </Link>
            <Link href="/" target="_blank" className="text-sm text-muted hover:text-primary flex items-center gap-1 px-1">
              <ExternalLink className="w-3.5 h-3.5" /> View Website
            </Link>
          </>
        }
      />

      <div className="flex-1 flex flex-col min-w-0">
        <DashboardTopBar
          theme="editor"
          sectionTitle={activeMeta?.label ?? "All Sections"}
          sectionSubtitle={
            activeMeta
              ? activeMeta.desc
              : "Click any tile or menu item to edit website content"
          }
          sectionIcon={activeMeta?.icon}
          sectionColor={activeMeta?.color}
          menuItems={sidebarNav}
          activeMenuId={activeSection ?? undefined}
          onMenuSelect={(id) => setActiveSection(id)}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          actions={
            <>
              {message && (
                <span className="text-emerald-100 text-xs sm:text-sm font-medium flex items-center gap-1 bg-white/15 px-2 sm:px-3 py-2 rounded-lg truncate max-w-[120px] sm:max-w-none">
                  <Check className="w-4 h-4 shrink-0" /> <span className="truncate">{message}</span>
                </span>
              )}
              <Link
                href="/"
                target="_blank"
                className="hidden sm:inline-flex items-center gap-1 text-sm bg-white/15 hover:bg-white/25 px-3 py-2 rounded-lg border border-white/20 min-h-11 touch-manipulation"
              >
                View Site
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-1.5 text-sm bg-white/15 hover:bg-white/25 active:bg-white/30 px-3 py-2.5 rounded-lg border border-white/20 min-h-11 touch-manipulation"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-1.5 text-sm bg-white text-violet-800 hover:bg-violet-50 active:bg-violet-100 px-3 sm:px-4 py-2.5 rounded-lg font-semibold shadow-md min-h-11 touch-manipulation"
              >
                <Save className="w-4 h-4" /> {saving ? "Saving..." : "Save All"}
              </button>
            </>
          }
        />

        <main className="flex-1 p-3 sm:p-6 overflow-auto dashboard-main max-w-7xl w-full mx-auto">
        {/* Dashboard - Section Tiles */}
        {!activeSection && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {sectionTiles.map((tile) => {
              const count = getItemCount(tile.id);
              const Icon = tile.icon;
              return (
                <button
                  key={tile.id}
                  onClick={() => setActiveSection(tile.id)}
                  className={`bg-white rounded-2xl border-2 p-5 text-left hover:shadow-xl hover:-translate-y-1 transition-all group shadow-sm ${editorTheme.cardAccent}`}
                >
                  <div className={`w-12 h-12 ${tile.color} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-md`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="font-bold text-foreground mb-1">{tile.label}</h3>
                  <p className="text-xs text-muted leading-relaxed">{tile.desc}</p>
                  {count !== null && (
                    <span className="inline-block mt-3 text-xs bg-primary-light text-primary-dark px-2 py-1 rounded-full font-medium">
                      {count} items
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Header Section Tiles */}
        {activeSection === "header" && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <EditTile title="Hospital Info">
              <Field label="Hospital Name"><input className="input-field" value={content.header.hospitalName} onChange={(e) => updateField("header.hospitalName", e.target.value)} /></Field>
              <Field label="Logo Text"><input className="input-field" value={content.header.logoText} onChange={(e) => updateField("header.logoText", e.target.value)} /></Field>
              <Field label="Emergency Number"><input className="input-field" value={content.header.emergencyNumber} onChange={(e) => updateField("header.emergencyNumber", e.target.value)} /></Field>
            </EditTile>
            {content.header.navItems.map((item, i) => (
              <EditTile key={i} title={`Nav Link ${i + 1}`} onDelete={() => { const items = content.header.navItems.filter((_, j) => j !== i); updateField("header.navItems", items); }}>
                <Field label="Label"><input className="input-field" value={item.label} onChange={(e) => { const items = [...content.header.navItems]; items[i] = { ...items[i], label: e.target.value }; updateField("header.navItems", items); }} /></Field>
                <Field label="URL"><input className="input-field" value={item.href} onChange={(e) => { const items = [...content.header.navItems]; items[i] = { ...items[i], href: e.target.value }; updateField("header.navItems", items); }} /></Field>
              </EditTile>
            ))}
            <button onClick={() => updateField("header.navItems", [...content.header.navItems, { label: "New Link", href: "/" }])} className="border-2 border-dashed border-primary rounded-2xl p-6 flex flex-col items-center justify-center gap-2 text-primary hover:bg-primary-light transition-colors min-h-[160px]">
              <Plus className="w-8 h-8" /><span className="font-medium text-sm">Add Nav Link</span>
            </button>
          </div>
        )}

        {/* Hero Section Tiles */}
        {activeSection === "hero" && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <EditTile title="Banner Settings" className="sm:col-span-2">
              <Field label="Banner Image Path"><input className="input-field" value={content.hero.bannerImage} onChange={(e) => updateField("hero.bannerImage", e.target.value)} /></Field>
              <Field label="Tagline"><input className="input-field" value={content.hero.tagline} onChange={(e) => updateField("hero.tagline", e.target.value)} /></Field>
              <Field label="Subtitle"><input className="input-field" value={content.hero.subtitle} onChange={(e) => updateField("hero.subtitle", e.target.value)} /></Field>
            </EditTile>
            {content.hero.quickServices.map((s, i) => (
              <EditTile key={i} title={s.title || `Service ${i + 1}`}>
                <Field label="Title"><input className="input-field" value={s.title} onChange={(e) => { const arr = [...content.hero.quickServices]; arr[i] = { ...arr[i], title: e.target.value }; updateField("hero.quickServices", arr); }} /></Field>
                <Field label="Description"><input className="input-field" value={s.description} onChange={(e) => { const arr = [...content.hero.quickServices]; arr[i] = { ...arr[i], description: e.target.value }; updateField("hero.quickServices", arr); }} /></Field>
              </EditTile>
            ))}
          </div>
        )}

        {/* About Section Tiles */}
        {activeSection === "about" && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <EditTile title="Introduction" className="sm:col-span-2 lg:col-span-3">
              <textarea className="input-field min-h-24" value={content.about.introduction} onChange={(e) => updateField("about.introduction", e.target.value)} />
            </EditTile>
            <EditTile title="Vision"><textarea className="input-field min-h-20" value={content.about.vision} onChange={(e) => updateField("about.vision", e.target.value)} /></EditTile>
            <EditTile title="Mission"><textarea className="input-field min-h-20" value={content.about.mission} onChange={(e) => updateField("about.mission", e.target.value)} /></EditTile>
            <EditTile title="Chairman Message">
              <Field label="Name"><input className="input-field" value={content.about.chairmanName} onChange={(e) => updateField("about.chairmanName", e.target.value)} /></Field>
              <Field label="Message"><textarea className="input-field min-h-24" value={content.about.chairmanMessage} onChange={(e) => updateField("about.chairmanMessage", e.target.value)} /></Field>
            </EditTile>
            {content.about.achievements.map((a, i) => (
              <EditTile key={i} title={`Achievement ${i + 1}`} onDelete={() => updateField("about.achievements", content.about.achievements.filter((_, j) => j !== i))}>
                <input className="input-field" value={a} onChange={(e) => { const arr = [...content.about.achievements]; arr[i] = e.target.value; updateField("about.achievements", arr); }} />
              </EditTile>
            ))}
            <button onClick={() => updateField("about.achievements", [...content.about.achievements, "New achievement"])} className="border-2 border-dashed border-primary rounded-2xl p-6 flex flex-col items-center justify-center gap-2 text-primary hover:bg-primary-light transition-colors min-h-[120px]">
              <Plus className="w-6 h-6" /><span className="font-medium text-sm">Add Achievement</span>
            </button>
          </div>
        )}

        {/* Departments Tiles */}
        {activeSection === "departments" && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {content.departments.map((d, i) => (
              <EditTile key={d.id} title={d.name} onDelete={() => updateField("departments", content.departments.filter((_, j) => j !== i))}>
                <Field label="Name"><input className="input-field" value={d.name} onChange={(e) => { const arr = [...content.departments]; arr[i] = { ...arr[i], name: e.target.value }; updateField("departments", arr); }} /></Field>
                <Field label="Description"><textarea className="input-field" value={d.description} onChange={(e) => { const arr = [...content.departments]; arr[i] = { ...arr[i], description: e.target.value }; updateField("departments", arr); }} /></Field>
              </EditTile>
            ))}
            <button onClick={() => updateField("departments", [...content.departments, { id: `dept-${Date.now()}`, name: "New Department", description: "Description", icon: "stethoscope" }])} className="border-2 border-dashed border-primary rounded-2xl p-6 flex flex-col items-center justify-center gap-2 text-primary hover:bg-primary-light transition-colors min-h-[180px]">
              <Plus className="w-8 h-8" /><span className="font-medium text-sm">Add Department</span>
            </button>
          </div>
        )}

        {/* Doctors Tiles */}
        {activeSection === "doctors" && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {content.doctors.map((d, i) => (
              <EditTile key={d.id} title={d.name} onDelete={() => updateField("doctors", content.doctors.filter((_, j) => j !== i))}>
                <Field label="Name"><input className="input-field" value={d.name} onChange={(e) => { const arr = [...content.doctors]; arr[i] = { ...arr[i], name: e.target.value }; updateField("doctors", arr); }} /></Field>
                <Field label="Qualification"><input className="input-field" value={d.qualification} onChange={(e) => { const arr = [...content.doctors]; arr[i] = { ...arr[i], qualification: e.target.value }; updateField("doctors", arr); }} /></Field>
                <Field label="Experience"><input className="input-field" value={d.experience} onChange={(e) => { const arr = [...content.doctors]; arr[i] = { ...arr[i], experience: e.target.value }; updateField("doctors", arr); }} /></Field>
                <Field label="Specialization"><input className="input-field" value={d.specialization} onChange={(e) => { const arr = [...content.doctors]; arr[i] = { ...arr[i], specialization: e.target.value }; updateField("doctors", arr); }} /></Field>
              </EditTile>
            ))}
            <button onClick={() => updateField("doctors", [...content.doctors, { id: `doc-${Date.now()}`, name: "Dr. New Doctor", photo: "", qualification: "MBBS", experience: "5+ Years", specialization: "General", departmentId: "dept-1" }])} className="border-2 border-dashed border-primary rounded-2xl p-6 flex flex-col items-center justify-center gap-2 text-primary hover:bg-primary-light transition-colors min-h-[220px]">
              <Plus className="w-8 h-8" /><span className="font-medium text-sm">Add Doctor</span>
            </button>
          </div>
        )}

        {/* Facilities Tiles */}
        {activeSection === "facilities" && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {content.facilities.map((f, i) => (
              <EditTile key={f.id} title={f.name} onDelete={() => updateField("facilities", content.facilities.filter((_, j) => j !== i))}>
                <Field label="Name"><input className="input-field" value={f.name} onChange={(e) => { const arr = [...content.facilities]; arr[i] = { ...arr[i], name: e.target.value }; updateField("facilities", arr); }} /></Field>
                <Field label="Description"><textarea className="input-field" value={f.description} onChange={(e) => { const arr = [...content.facilities]; arr[i] = { ...arr[i], description: e.target.value }; updateField("facilities", arr); }} /></Field>
              </EditTile>
            ))}
            <button onClick={() => updateField("facilities", [...content.facilities, { id: `fac-${Date.now()}`, name: "New Facility", description: "Description", icon: "building" }])} className="border-2 border-dashed border-primary rounded-2xl p-6 flex flex-col items-center justify-center gap-2 text-primary hover:bg-primary-light transition-colors min-h-[160px]">
              <Plus className="w-8 h-8" /><span className="font-medium text-sm">Add Facility</span>
            </button>
          </div>
        )}

        {/* Testimonials Tiles */}
        {activeSection === "testimonials" && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {content.testimonials.map((t, i) => (
              <EditTile key={t.id} title={t.patientName} onDelete={() => updateField("testimonials", content.testimonials.filter((_, j) => j !== i))}>
                <Field label="Patient Name"><input className="input-field" value={t.patientName} onChange={(e) => { const arr = [...content.testimonials]; arr[i] = { ...arr[i], patientName: e.target.value }; updateField("testimonials", arr); }} /></Field>
                <Field label="Review"><textarea className="input-field" value={t.review} onChange={(e) => { const arr = [...content.testimonials]; arr[i] = { ...arr[i], review: e.target.value }; updateField("testimonials", arr); }} /></Field>
                <Field label="Rating (1-5)"><input type="number" min={1} max={5} className="input-field" value={t.rating} onChange={(e) => { const arr = [...content.testimonials]; arr[i] = { ...arr[i], rating: parseInt(e.target.value) || 5 }; updateField("testimonials", arr); }} /></Field>
              </EditTile>
            ))}
            <button onClick={() => updateField("testimonials", [...content.testimonials, { id: `test-${Date.now()}`, patientName: "Patient", review: "Great service!", rating: 5, date: new Date().toISOString().split("T")[0] }])} className="border-2 border-dashed border-primary rounded-2xl p-6 flex flex-col items-center justify-center gap-2 text-primary hover:bg-primary-light transition-colors min-h-[180px]">
              <Plus className="w-8 h-8" /><span className="font-medium text-sm">Add Testimonial</span>
            </button>
          </div>
        )}

        {/* Gallery Tiles */}
        {activeSection === "gallery" && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {content.gallery.map((g, i) => (
              <EditTile key={g.id} title={g.title} onDelete={() => updateField("gallery", content.gallery.filter((_, j) => j !== i))}>
                <Field label="Title"><input className="input-field" value={g.title} onChange={(e) => { const arr = [...content.gallery]; arr[i] = { ...arr[i], title: e.target.value }; updateField("gallery", arr); }} /></Field>
                <Field label="Category">
                  <select className="input-field" value={g.category} onChange={(e) => { const arr = [...content.gallery]; arr[i] = { ...arr[i], category: e.target.value as "hospital" | "doctors" | "events" | "videos" }; updateField("gallery", arr); }}>
                    <option value="hospital">Hospital</option>
                    <option value="doctors">Doctors</option>
                    <option value="events">Events</option>
                    <option value="videos">Videos</option>
                  </select>
                </Field>
              </EditTile>
            ))}
            <button onClick={() => updateField("gallery", [...content.gallery, { id: `gal-${Date.now()}`, title: "New Image", image: "", category: "hospital" as const, type: "image" as const }])} className="border-2 border-dashed border-primary rounded-2xl p-6 flex flex-col items-center justify-center gap-2 text-primary hover:bg-primary-light transition-colors min-h-[140px]">
              <Plus className="w-8 h-8" /><span className="font-medium text-sm">Add Gallery Item</span>
            </button>
          </div>
        )}

        {/* Contact Tiles */}
        {activeSection === "contact" && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <EditTile title="Address" className="sm:col-span-2">
              <textarea className="input-field min-h-20" value={content.contact.address} onChange={(e) => updateField("contact.address", e.target.value)} />
            </EditTile>
            <EditTile title="Phone"><input className="input-field" value={content.contact.phone} onChange={(e) => updateField("contact.phone", e.target.value)} /></EditTile>
            <EditTile title="Email"><input className="input-field" value={content.contact.email} onChange={(e) => updateField("contact.email", e.target.value)} /></EditTile>
            <EditTile title="Working Hours"><input className="input-field" value={content.contact.workingHours} onChange={(e) => updateField("contact.workingHours", e.target.value)} /></EditTile>
          </div>
        )}

        {/* Footer Tiles */}
        {activeSection === "footer" && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <EditTile title="Copyright">
              <input className="input-field" value={content.footer.copyright} onChange={(e) => updateField("footer.copyright", e.target.value)} />
            </EditTile>
            {content.footer.quickLinks.map((l, i) => (
              <EditTile key={i} title={`Link: ${l.label}`} onDelete={() => updateField("footer.quickLinks", content.footer.quickLinks.filter((_, j) => j !== i))}>
                <Field label="Label"><input className="input-field" value={l.label} onChange={(e) => { const arr = [...content.footer.quickLinks]; arr[i] = { ...arr[i], label: e.target.value }; updateField("footer.quickLinks", arr); }} /></Field>
                <Field label="URL"><input className="input-field" value={l.href} onChange={(e) => { const arr = [...content.footer.quickLinks]; arr[i] = { ...arr[i], href: e.target.value }; updateField("footer.quickLinks", arr); }} /></Field>
              </EditTile>
            ))}
            <button onClick={() => updateField("footer.quickLinks", [...content.footer.quickLinks, { label: "New Link", href: "/" }])} className="border-2 border-dashed border-primary rounded-2xl p-6 flex flex-col items-center justify-center gap-2 text-primary hover:bg-primary-light transition-colors min-h-[140px]">
              <Plus className="w-6 h-6" /><span className="font-medium text-sm">Add Footer Link</span>
            </button>
          </div>
        )}
      </main>
      </div>
    </div>
  );
}
