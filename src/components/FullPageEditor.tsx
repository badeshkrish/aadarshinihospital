"use client";

import { useState, useEffect, useCallback } from "react";
import {
  LogIn, Save, Plus, Trash2, Link2, ExternalLink, Eye, Pencil,
  Check, Copy, Layout, Image as ImageIcon, Info, Building2,
  Stethoscope, HeartPulse, MessageSquare, Images, Phone, PanelBottom,
  Menu, X,
} from "lucide-react";
import Link from "next/link";
import type { HospitalContent } from "@/types";
import { tryAuthLogin } from "@/lib/api/auth";
import { saveSiteContent } from "@/lib/api/content";
import { isAdminLoggedIn, setAdminLoggedIn } from "@/lib/admin-session";
import { DASHBOARD_LOGO_SIZE } from "@/lib/dashboard/sidebar-layout";
import HospitalLogo from "@/components/HospitalLogo";
import HospitalBrandName from "@/components/HospitalBrandName";
import DashboardDisplayMenu from "@/components/dashboard/DashboardDisplayMenu";
import { useDashboardDisplay } from "@/components/dashboard/useDashboardDisplay";
import { portalThemes } from "@/components/dashboard/portal-theme";

interface FullPageEditorProps {
  initialContent: HospitalContent;
}

const sections = [
  { id: "header", label: "Header", icon: Layout, color: "bg-blue-500" },
  { id: "hero", label: "Hero Banner", icon: ImageIcon, color: "bg-teal-500" },
  { id: "about", label: "About Us", icon: Info, color: "bg-indigo-500" },
  { id: "departments", label: "Departments", icon: Building2, color: "bg-purple-500" },
  { id: "doctors", label: "Doctors", icon: Stethoscope, color: "bg-green-500" },
  { id: "facilities", label: "Facilities", icon: HeartPulse, color: "bg-cyan-500" },
  { id: "testimonials", label: "Testimonials", icon: MessageSquare, color: "bg-amber-500" },
  { id: "gallery", label: "Gallery", icon: Images, color: "bg-pink-500" },
  { id: "contact", label: "Contact", icon: Phone, color: "bg-orange-500" },
  { id: "footer", label: "Footer", icon: PanelBottom, color: "bg-slate-600" },
];

function Tile({ title, children, onDelete, span = "" }: {
  title: string; children: React.ReactNode; onDelete?: () => void; span?: string;
}) {
  return (
    <div className={`bg-white rounded-xl border-2 border-slate-200 p-4 hover:border-primary transition-colors ${span}`}>
      <div className="flex justify-between items-center mb-3 pb-2 border-b">
        <span className="font-semibold text-sm flex items-center gap-1.5"><Pencil className="w-3 h-3 text-primary" />{title}</span>
        {onDelete && <button onClick={onDelete} className="text-red-500 p-1 hover:bg-red-50 rounded"><Trash2 className="w-4 h-4" /></button>}
      </div>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function F({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><label className="text-xs font-medium text-slate-600 mb-0.5 block">{label}</label>{children}</div>;
}

export default function FullPageEditor({ initialContent }: FullPageEditorProps) {
  const [auth, setAuth] = useState(false);
  const [login, setLogin] = useState({ username: "", password: "" });
  const [content, setContent] = useState(initialContent);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [view, setView] = useState<"edit" | "split" | "preview">("edit");
  const [siteUrl, setSiteUrl] = useState("");
  const [copied, setCopied] = useState("");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const display = useDashboardDisplay("editor");

  useEffect(() => {
    setSiteUrl(window.location.origin);
    if (isAdminLoggedIn()) setAuth(true);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileNavOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileNavOpen]);

  const update = useCallback((path: string, value: unknown) => {
    setContent((prev) => {
      const c = JSON.parse(JSON.stringify(prev));
      const keys = path.split(".");
      let obj: Record<string, unknown> = c;
      for (let i = 0; i < keys.length - 1; i++) obj = obj[keys[i]] as Record<string, unknown>;
      obj[keys[keys.length - 1]] = value;
      return c;
    });
  }, []);

  const save = async () => {
    setSaving(true);
    setMsg("");
    const result = await saveSiteContent(content);
    setMsg(result.ok ? "Website saved!" : result.error || "Save failed");
    setSaving(false);
    setTimeout(() => setMsg(""), 5000);
  };

  const copyLink = (url: string, key: string) => {
    navigator.clipboard.writeText(url);
    setCopied(key);
    setTimeout(() => setCopied(""), 2000);
  };

  const scrollTo = (id: string) => {
    setMobileNavOpen(false);
    document.getElementById(`section-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (!auth) {
    const editorTheme = portalThemes.editor;
    return (
      <div
        className={`min-h-screen ${editorTheme.loginBg} flex items-center justify-center p-4 safe-area-pt safe-area-pb relative overflow-hidden dashboard-main ${display.portalClassName}`}
        data-dash-text={display.portalProps["data-dash-text"]}
        data-dash-color={display.portalProps["data-dash-color"]}
      >
        <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 safe-area-pt">
          <DashboardDisplayMenu {...display.displayMenuProps} variant="login" />
        </div>
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute top-10 left-10 w-64 h-64 rounded-full bg-white blur-3xl" />
          <div className="absolute bottom-10 right-10 w-80 h-80 rounded-full bg-white blur-3xl" />
        </div>
        <div className="card max-w-md w-full relative shadow-2xl border-0 ring-1 ring-white/20">
          <div className="text-center mb-6">
            <div className="flex flex-col items-center gap-4 mb-4">
              <HospitalLogo size={DASHBOARD_LOGO_SIZE.login} className="ring-2 ring-violet-200 shadow-lg" />
              <HospitalBrandName
                name="Aadarshini Hospital"
                size="login"
                portalTheme="editor"
                animated
                as="h1"
              />
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-600">
                Specialty Hospital
              </p>
            </div>
            <h2 className="text-xl font-bold text-foreground">Full Page Website Editor</h2>
            <p className="text-muted text-sm mt-2">
              Edit your entire hospital website online
            </p>
          </div>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const ok = await tryAuthLogin({ ...login, type: "admin" });
              if (ok) {
                setAdminLoggedIn();
                setAuth(true);
              } else alert("Invalid login");
            }}
            className="space-y-4"
          >
            <F label="Username">
              <input
                className="input-field"
                value={login.username}
                onChange={(e) => setLogin({ ...login, username: e.target.value })}
              />
            </F>
            <F label="Password">
              <input
                type="password"
                className="input-field"
                value={login.password}
                onChange={(e) => setLogin({ ...login, password: e.target.value })}
              />
            </F>
            <button type="submit" className="btn-primary w-full justify-center min-h-11">
              <LogIn className="w-4 h-4" /> Login to Editor
            </button>
          </form>
        </div>
      </div>
    );
  }

  const editorUrl = `${siteUrl}/editor`;
  const websiteUrl = siteUrl;

  const sectionContent = (id: string) => {
    switch (id) {
      case "header": return (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <Tile title="Hospital Info">
            <F label="Hospital Name"><input className="input-field text-sm" value={content.header.hospitalName} onChange={(e) => update("header.hospitalName", e.target.value)} /></F>
            <F label="Emergency"><input className="input-field text-sm" value={content.header.emergencyNumber} onChange={(e) => update("header.emergencyNumber", e.target.value)} /></F>
          </Tile>
          {content.header.navItems.map((item, i) => (
            <Tile key={i} title={`Menu: ${item.label}`} onDelete={() => update("header.navItems", content.header.navItems.filter((_, j) => j !== i))}>
              <F label="Label"><input className="input-field text-sm" value={item.label} onChange={(e) => { const a = [...content.header.navItems]; a[i] = { ...a[i], label: e.target.value }; update("header.navItems", a); }} /></F>
              <F label="Link"><input className="input-field text-sm" value={item.href} onChange={(e) => { const a = [...content.header.navItems]; a[i] = { ...a[i], href: e.target.value }; update("header.navItems", a); }} /></F>
            </Tile>
          ))}
          <button onClick={() => update("header.navItems", [...content.header.navItems, { label: "New", href: "/" }])} className="border-2 border-dashed border-primary rounded-xl p-4 text-primary text-sm flex items-center justify-center gap-1 hover:bg-teal-50"><Plus className="w-4 h-4" /> Add Menu</button>
        </div>
      );
      case "hero": return (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <Tile title="Banner" span="sm:col-span-2">
            <F label="Image Path"><input className="input-field text-sm" value={content.hero.bannerImage} onChange={(e) => update("hero.bannerImage", e.target.value)} /></F>
            <F label="Tagline"><input className="input-field text-sm" value={content.hero.tagline} onChange={(e) => update("hero.tagline", e.target.value)} /></F>
            <F label="Subtitle"><input className="input-field text-sm" value={content.hero.subtitle} onChange={(e) => update("hero.subtitle", e.target.value)} /></F>
          </Tile>
          {content.hero.quickServices.map((s, i) => (
            <Tile key={i} title={s.title}>
              <F label="Title"><input className="input-field text-sm" value={s.title} onChange={(e) => { const a = [...content.hero.quickServices]; a[i] = { ...a[i], title: e.target.value }; update("hero.quickServices", a); }} /></F>
              <F label="Desc"><input className="input-field text-sm" value={s.description} onChange={(e) => { const a = [...content.hero.quickServices]; a[i] = { ...a[i], description: e.target.value }; update("hero.quickServices", a); }} /></F>
            </Tile>
          ))}
        </div>
      );
      case "about": return (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <Tile title="Introduction" span="col-span-full"><textarea className="input-field text-sm min-h-20" value={content.about.introduction} onChange={(e) => update("about.introduction", e.target.value)} /></Tile>
          <Tile title="Vision"><textarea className="input-field text-sm min-h-16" value={content.about.vision} onChange={(e) => update("about.vision", e.target.value)} /></Tile>
          <Tile title="Mission"><textarea className="input-field text-sm min-h-16" value={content.about.mission} onChange={(e) => update("about.mission", e.target.value)} /></Tile>
          <Tile title="Chairman">
            <F label="Name"><input className="input-field text-sm" value={content.about.chairmanName} onChange={(e) => update("about.chairmanName", e.target.value)} /></F>
            <F label="Message"><textarea className="input-field text-sm min-h-16" value={content.about.chairmanMessage} onChange={(e) => update("about.chairmanMessage", e.target.value)} /></F>
          </Tile>
          {content.about.achievements.map((a, i) => (
            <Tile key={i} title={`Achievement ${i + 1}`} onDelete={() => update("about.achievements", content.about.achievements.filter((_, j) => j !== i))}>
              <input className="input-field text-sm" value={a} onChange={(e) => { const arr = [...content.about.achievements]; arr[i] = e.target.value; update("about.achievements", arr); }} />
            </Tile>
          ))}
          <button onClick={() => update("about.achievements", [...content.about.achievements, "New achievement"])} className="border-2 border-dashed border-primary rounded-xl p-3 text-primary text-sm flex items-center justify-center gap-1"><Plus className="w-4 h-4" /> Add</button>
        </div>
      );
      case "departments": return (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {content.departments.map((d, i) => (
            <Tile key={d.id} title={d.name} onDelete={() => update("departments", content.departments.filter((_, j) => j !== i))}>
              <F label="Name"><input className="input-field text-sm" value={d.name} onChange={(e) => { const a = [...content.departments]; a[i] = { ...a[i], name: e.target.value }; update("departments", a); }} /></F>
              <F label="Desc"><textarea className="input-field text-sm" value={d.description} onChange={(e) => { const a = [...content.departments]; a[i] = { ...a[i], description: e.target.value }; update("departments", a); }} /></F>
            </Tile>
          ))}
          <button onClick={() => update("departments", [...content.departments, { id: `dept-${Date.now()}`, name: "New Dept", description: "", icon: "stethoscope" }])} className="border-2 border-dashed border-primary rounded-xl p-4 text-primary text-sm flex flex-col items-center justify-center gap-1 min-h-[120px]"><Plus className="w-5 h-5" /> Add Dept</button>
        </div>
      );
      case "doctors": return (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {content.doctors.map((d, i) => (
            <Tile key={d.id} title={d.name} onDelete={() => update("doctors", content.doctors.filter((_, j) => j !== i))}>
              <F label="Name"><input className="input-field text-sm" value={d.name} onChange={(e) => { const a = [...content.doctors]; a[i] = { ...a[i], name: e.target.value }; update("doctors", a); }} /></F>
              <F label="Qualification"><input className="input-field text-sm" value={d.qualification} onChange={(e) => { const a = [...content.doctors]; a[i] = { ...a[i], qualification: e.target.value }; update("doctors", a); }} /></F>
              <F label="Experience"><input className="input-field text-sm" value={d.experience} onChange={(e) => { const a = [...content.doctors]; a[i] = { ...a[i], experience: e.target.value }; update("doctors", a); }} /></F>
              <F label="Specialization"><input className="input-field text-sm" value={d.specialization} onChange={(e) => { const a = [...content.doctors]; a[i] = { ...a[i], specialization: e.target.value }; update("doctors", a); }} /></F>
            </Tile>
          ))}
          <button onClick={() => update("doctors", [...content.doctors, { id: `doc-${Date.now()}`, name: "Dr. New", photo: "", qualification: "MBBS", experience: "5+ Years", specialization: "General", departmentId: "dept-1" }])} className="border-2 border-dashed border-primary rounded-xl p-4 text-primary text-sm flex flex-col items-center justify-center gap-1 min-h-[140px]"><Plus className="w-5 h-5" /> Add Doctor</button>
        </div>
      );
      case "facilities": return (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {content.facilities.map((f, i) => (
            <Tile key={f.id} title={f.name} onDelete={() => update("facilities", content.facilities.filter((_, j) => j !== i))}>
              <F label="Name"><input className="input-field text-sm" value={f.name} onChange={(e) => { const a = [...content.facilities]; a[i] = { ...a[i], name: e.target.value }; update("facilities", a); }} /></F>
              <F label="Desc"><textarea className="input-field text-sm" value={f.description} onChange={(e) => { const a = [...content.facilities]; a[i] = { ...a[i], description: e.target.value }; update("facilities", a); }} /></F>
            </Tile>
          ))}
          <button onClick={() => update("facilities", [...content.facilities, { id: `fac-${Date.now()}`, name: "New", description: "", icon: "building" }])} className="border-2 border-dashed border-primary rounded-xl p-4 text-primary text-sm flex flex-col items-center justify-center gap-1"><Plus className="w-5 h-5" /> Add</button>
        </div>
      );
      case "testimonials": return (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {content.testimonials.map((t, i) => (
            <Tile key={t.id} title={t.patientName} onDelete={() => update("testimonials", content.testimonials.filter((_, j) => j !== i))}>
              <F label="Name"><input className="input-field text-sm" value={t.patientName} onChange={(e) => { const a = [...content.testimonials]; a[i] = { ...a[i], patientName: e.target.value }; update("testimonials", a); }} /></F>
              <F label="Review"><textarea className="input-field text-sm" value={t.review} onChange={(e) => { const a = [...content.testimonials]; a[i] = { ...a[i], review: e.target.value }; update("testimonials", a); }} /></F>
              <F label="Rating"><input type="number" min={1} max={5} className="input-field text-sm" value={t.rating} onChange={(e) => { const a = [...content.testimonials]; a[i] = { ...a[i], rating: parseInt(e.target.value) || 5 }; update("testimonials", a); }} /></F>
            </Tile>
          ))}
          <button onClick={() => update("testimonials", [...content.testimonials, { id: `test-${Date.now()}`, patientName: "Patient", review: "Great!", rating: 5, date: new Date().toISOString().split("T")[0] }])} className="border-2 border-dashed border-primary rounded-xl p-4 text-primary text-sm flex flex-col items-center justify-center gap-1"><Plus className="w-5 h-5" /> Add</button>
        </div>
      );
      case "gallery": return (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {content.gallery.map((g, i) => (
            <Tile key={g.id} title={g.title} onDelete={() => update("gallery", content.gallery.filter((_, j) => j !== i))}>
              <F label="Title"><input className="input-field text-sm" value={g.title} onChange={(e) => { const a = [...content.gallery]; a[i] = { ...a[i], title: e.target.value }; update("gallery", a); }} /></F>
              <F label="Category"><select className="input-field text-sm" value={g.category} onChange={(e) => { const a = [...content.gallery]; a[i] = { ...a[i], category: e.target.value as "hospital" | "doctors" | "events" | "videos" }; update("gallery", a); }}><option value="hospital">Hospital</option><option value="doctors">Doctors</option><option value="events">Events</option><option value="videos">Videos</option></select></F>
            </Tile>
          ))}
          <button onClick={() => update("gallery", [...content.gallery, { id: `gal-${Date.now()}`, title: "New", image: "", category: "hospital" as const, type: "image" as const }])} className="border-2 border-dashed border-primary rounded-xl p-4 text-primary text-sm flex flex-col items-center justify-center gap-1"><Plus className="w-5 h-5" /> Add</button>
        </div>
      );
      case "contact": return (
        <div className="grid sm:grid-cols-2 gap-3">
          <Tile title="Address" span="col-span-full"><textarea className="input-field text-sm min-h-16" value={content.contact.address} onChange={(e) => update("contact.address", e.target.value)} /></Tile>
          <Tile title="Phone"><input className="input-field text-sm" value={content.contact.phone} onChange={(e) => update("contact.phone", e.target.value)} /></Tile>
          <Tile title="Email"><input className="input-field text-sm" value={content.contact.email} onChange={(e) => update("contact.email", e.target.value)} /></Tile>
          <Tile title="Hours"><input className="input-field text-sm" value={content.contact.workingHours} onChange={(e) => update("contact.workingHours", e.target.value)} /></Tile>
        </div>
      );
      case "footer": return (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <Tile title="Copyright"><input className="input-field text-sm" value={content.footer.copyright} onChange={(e) => update("footer.copyright", e.target.value)} /></Tile>
          {content.footer.quickLinks.map((l, i) => (
            <Tile key={i} title={l.label} onDelete={() => update("footer.quickLinks", content.footer.quickLinks.filter((_, j) => j !== i))}>
              <F label="Label"><input className="input-field text-sm" value={l.label} onChange={(e) => { const a = [...content.footer.quickLinks]; a[i] = { ...a[i], label: e.target.value }; update("footer.quickLinks", a); }} /></F>
              <F label="URL"><input className="input-field text-sm" value={l.href} onChange={(e) => { const a = [...content.footer.quickLinks]; a[i] = { ...a[i], href: e.target.value }; update("footer.quickLinks", a); }} /></F>
            </Tile>
          ))}
          <button onClick={() => update("footer.quickLinks", [...content.footer.quickLinks, { label: "New", href: "/" }])} className="border-2 border-dashed border-primary rounded-xl p-3 text-primary text-sm flex items-center justify-center gap-1"><Plus className="w-4 h-4" /> Add Link</button>
        </div>
      );
      default: return null;
    }
  };

  const editorTheme = portalThemes.editor;

  return (
    <div
      className={`min-h-screen flex flex-col ${editorTheme.pageBg} ${display.portalClassName}`}
      data-dash-text={display.portalProps["data-dash-text"]}
      data-dash-color={display.portalProps["data-dash-color"]}
    >
      {/* Top Bar */}
      <header className={`${editorTheme.topBar} text-white sticky top-0 z-50 shadow-lg safe-area-pt`}>
        <div className="px-3 sm:px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 mb-3">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
              {view !== "preview" && (
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(true)}
                  className="md:hidden p-2.5 rounded-lg bg-white/15 hover:bg-white/25 min-h-11 min-w-11 flex items-center justify-center touch-manipulation shrink-0"
                  aria-label="Open section menu"
                >
                  <Menu className="w-5 h-5" />
                </button>
              )}
              <HospitalLogo size={DASHBOARD_LOGO_SIZE.topBar} className="ring-2 ring-white/30 shadow-md shrink-0" />
              <div className="min-w-0 border-l border-white/20 pl-2 sm:pl-3">
                <HospitalBrandName
                  name="Aadarshini Hospital"
                  size="topbar"
                  portalTheme="editor"
                  onDark
                  animated
                  as="h1"
                  className="block dashboard-header-brand"
                />
                <p className="text-[10px] text-violet-200 uppercase tracking-widest mt-0.5">
                  Full Page Website Editor
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto justify-end">
              <DashboardDisplayMenu {...display.displayMenuProps} variant="header" />
              {msg && (
                <span className="text-emerald-100 text-sm flex items-center gap-1 bg-white/15 px-3 py-2 rounded-lg min-h-11">
                  <Check className="w-4 h-4 shrink-0" />{msg}
                </span>
              )}
              <div className="flex bg-black/20 backdrop-blur-sm rounded-lg p-0.5 overflow-x-auto max-w-full touch-manipulation">
                {(["edit", "split", "preview"] as const).map((v) => (
                  <button
                    key={v}
                    onClick={() => setView(v)}
                    className={`px-3 py-2.5 sm:py-1.5 rounded-md text-xs font-medium capitalize transition-colors whitespace-nowrap min-h-11 sm:min-h-0 ${
                      view === v ? "bg-white text-violet-800 shadow" : "text-white/90 hover:bg-white/15"
                    }`}
                  >
                    {v === "edit" ? "Full Edit" : v === "split" ? "Split" : "Preview"}
                  </button>
                ))}
              </div>
              <button
                onClick={save}
                disabled={saving}
                className="flex items-center gap-1.5 text-sm bg-white text-violet-800 hover:bg-violet-50 px-4 py-2.5 rounded-lg font-semibold shadow-md min-h-11 touch-manipulation"
              >
                <Save className="w-4 h-4" />{saving ? "Saving..." : "Save"}
                <span className="hidden sm:inline"> Website</span>
              </button>
            </div>
          </div>
          {/* Online Links */}
          <div className="flex flex-wrap gap-3">
            <div className="flex items-center gap-2 bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-sm flex-1 min-w-[200px] backdrop-blur-sm">
              <Link2 className="w-4 h-4 text-violet-200 shrink-0" />
              <div className="min-w-0">
                <p className="text-[10px] text-violet-200 uppercase tracking-wide">Website Link</p>
                <a href={websiteUrl} target="_blank" className="font-medium text-white truncate block hover:underline">{websiteUrl}</a>
              </div>
              <button onClick={() => copyLink(websiteUrl, "site")} className="p-1.5 hover:bg-white/15 rounded shrink-0 text-white" title="Copy">{copied === "site" ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}</button>
              <a href={websiteUrl} target="_blank" className="p-1.5 hover:bg-white/15 rounded shrink-0 text-white"><ExternalLink className="w-4 h-4" /></a>
            </div>
            <div className="flex items-center gap-2 bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-sm flex-1 min-w-[200px] backdrop-blur-sm">
              <Pencil className="w-4 h-4 text-violet-200 shrink-0" />
              <div className="min-w-0">
                <p className="text-[10px] text-violet-200 uppercase tracking-wide">Editor Link</p>
                <span className="font-medium text-white truncate block">{editorUrl}</span>
              </div>
              <button onClick={() => copyLink(editorUrl, "editor")} className="p-1.5 hover:bg-white/15 rounded shrink-0 text-white">{copied === "editor" ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}</button>
            </div>
            <Link href="/admin" className="text-xs text-violet-200 hover:text-white self-center px-2 font-medium">Admin Panel →</Link>
          </div>
        </div>
      </header>

      {mobileNavOpen && view !== "preview" && (
        <div className="fixed inset-0 z-[60] md:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            aria-label="Close menu"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside
            className="absolute inset-y-0 left-0 w-[min(100%,20rem)] bg-white shadow-2xl flex flex-col safe-area-pb"
            role="dialog"
            aria-modal="true"
          >
            <div className="p-4 border-b bg-gradient-to-br from-violet-600 to-indigo-700 text-white flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <HospitalLogo size={DASHBOARD_LOGO_SIZE.sidebar} className="ring-2 ring-white/30 shrink-0" />
                <div className="min-w-0">
                  <HospitalBrandName
                    name="Aadarshini Hospital"
                    size="sidebar"
                    portalTheme="editor"
                    onDark
                    as="span"
                  />
                  <p className="text-[10px] text-violet-200 uppercase tracking-wider mt-1">
                    Jump to Section
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="p-2.5 rounded-lg bg-white/15 hover:bg-white/25 min-h-11 min-w-11 flex items-center justify-center touch-manipulation shrink-0"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="p-3 space-y-1 flex-1 overflow-y-auto overscroll-contain">
              {sections.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => scrollTo(s.id)}
                  className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-left hover:bg-violet-50 active:bg-violet-100 transition-colors touch-manipulation min-h-[52px]"
                >
                  <div className={`w-10 h-10 ${s.color} rounded-lg flex items-center justify-center shrink-0 shadow-sm`}>
                    <s.icon className="w-5 h-5 text-white" />
                  </div>
                  <span className="font-semibold text-sm">{s.label}</span>
                </button>
              ))}
            </nav>
            <div className="p-4 border-t border-border bg-slate-50 safe-area-pb">
              <DashboardDisplayMenu {...display.displayMenuProps} variant="drawer" />
            </div>
          </aside>
        </div>
      )}

      <div className="flex flex-1 overflow-hidden flex-col md:flex-row">
        {/* Section Nav — desktop */}
        {view !== "preview" && (
          <nav className="w-52 bg-white border-r shrink-0 overflow-y-auto hidden md:flex flex-col shadow-sm">
            <div className="p-4 border-b bg-gradient-to-br from-violet-50 to-indigo-50">
              <div className="flex items-center gap-2 mb-2">
                <HospitalLogo size={DASHBOARD_LOGO_SIZE.sidebar} className="ring-2 ring-violet-200" />
                <HospitalBrandName
                  name="Aadarshini Hospital"
                  size="sidebar"
                  portalTheme="editor"
                  as="span"
                />
              </div>
              <p className="text-[10px] font-bold text-violet-600 uppercase tracking-wider">
                Jump to Section
              </p>
            </div>
            <div className="p-3 space-y-1 flex-1">
            {sections.map((s) => (
              <button
                key={s.id}
                onClick={() => scrollTo(s.id)}
                className="w-full flex items-center gap-2 px-2 py-2 rounded-lg text-sm hover:bg-violet-50 hover:text-violet-800 text-left transition-colors"
              >
                <div className={`w-6 h-6 ${s.color} rounded flex items-center justify-center shrink-0 shadow-sm`}>
                  <s.icon className="w-3 h-3 text-white" />
                </div>
                {s.label}
              </button>
            ))}
            </div>
          </nav>
        )}

        {/* Editor Panel */}
        {view !== "preview" && (
          <div className={`overflow-y-auto p-3 sm:p-4 dashboard-main dashboard-editor-panel ${view === "split" ? "w-full md:w-1/2 min-h-0" : "flex-1 min-h-0"}`}>
            {sections.map((s) => (
              <div key={s.id} id={`section-${s.id}`} className="mb-8 scroll-mt-24">
                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-10 h-10 ${s.color} rounded-xl flex items-center justify-center`}><s.icon className="w-5 h-5 text-white" /></div>
                  <h2 className="text-xl font-bold">{s.label}</h2>
                </div>
                {sectionContent(s.id)}
              </div>
            ))}
          </div>
        )}

        {/* Live Preview */}
        {(view === "split" || view === "preview") && (
          <div
            className={`bg-slate-200 border-t md:border-t-0 md:border-l flex flex-col min-h-0 ${
              view === "preview" ? "flex-1" : "w-full md:w-1/2 h-[45vh] md:h-auto"
            }`}
          >
            <div className="bg-white border-b px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2">
              <span className="text-sm font-medium flex items-center gap-2 min-w-0">
                <Eye className="w-4 h-4 text-primary shrink-0" />
                <span className="truncate">Live Preview</span>
              </span>
              <a
                href={websiteUrl}
                target="_blank"
                className="text-xs text-primary hover:underline flex items-center gap-1 min-h-11 px-2 touch-manipulation shrink-0"
              >
                Open <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <iframe src={websiteUrl} className="flex-1 w-full bg-white min-h-0" title="Website Preview" />
          </div>
        )}
      </div>
    </div>
  );
}
