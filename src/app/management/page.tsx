"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  LogOut,
  Receipt,
  Pill,
  Package,
  BarChart3,
  Download,
  IndianRupee,
  LayoutDashboard,
  Pencil,
  Trash2,
  Eye,
  ExternalLink,
  Search,
  Settings2,
} from "lucide-react";
import type { Bill, BillFormState } from "@/types";
import { tryAuthLogin, logoutWithAuth } from "@/lib/api/auth";
import {
  isManagementLoggedIn,
  setManagementLoggedIn,
  clearManagementLoggedIn,
} from "@/lib/admin-session";
import PatientBillForm, {
  createDefaultBillForm,
  billToForm,
} from "@/components/management/PatientBillForm";
import BillInvoiceView from "@/components/management/BillInvoiceView";
import BillSearchPanel from "@/components/management/BillSearchPanel";
import BillingSettingsPanel from "@/components/management/BillingSettingsPanel";
import ManagementDisplayMenu from "@/components/management/ManagementDisplayMenu";
import { useManagementDisplay } from "@/components/management/useManagementDisplay";
import StockPurchaseForm, {
  createDefaultStockForm,
  stockItemToForm,
  type StockFormState,
} from "@/components/management/StockPurchaseForm";
import { buildQrImageUrl, buildUpiPaymentUrl } from "@/lib/management/billing-utils";
import {
  handlePrintBill,
  printPrescription,
  printStockBill,
  downloadStockPdf,
} from "@/lib/management/document-export";
import DashboardLogin from "@/components/dashboard/DashboardLogin";
import DashboardTopBar from "@/components/dashboard/DashboardTopBar";
import DashboardMobileDrawer from "@/components/dashboard/DashboardMobileDrawer";
import DashboardSlidingSidebar from "@/components/dashboard/DashboardSlidingSidebar";
import { portalThemes } from "@/components/dashboard/portal-theme";
import {
  DEFAULT_BILL_SEARCH,
  filterBills,
  type BillSearchFilters,
} from "@/lib/management/bill-search";
import {
  DEFAULT_BILLING_SETTINGS,
  type BillingSettings,
} from "@/lib/management/billing-settings";

type SectionId =
  | "op-billing"
  | "ip-billing"
  | "pharmacy-billing"
  | "stock"
  | "bill-search"
  | "billing-settings"
  | "gst"
  | "invoices";

const sections: {
  id: SectionId;
  label: string;
  icon: typeof Receipt;
  color: string;
}[] = [
  { id: "op-billing", label: "OP Billing", icon: Receipt, color: "bg-blue-500" },
  { id: "ip-billing", label: "IP Billing", icon: Receipt, color: "bg-indigo-500" },
  {
    id: "pharmacy-billing",
    label: "Pharmacy Billing",
    icon: Pill,
    color: "bg-purple-500",
  },
  { id: "stock", label: "Stock Management", icon: Package, color: "bg-orange-500" },
  { id: "bill-search", label: "Search Bills", icon: Search, color: "bg-cyan-500" },
  {
    id: "billing-settings",
    label: "Billing Settings",
    icon: Settings2,
    color: "bg-rose-500",
  },
  { id: "gst", label: "GST Reports", icon: BarChart3, color: "bg-teal-500" },
  { id: "invoices", label: "Invoices", icon: Download, color: "bg-green-500" },
];

const allSectionIds: SectionId[] = sections.map((s) => s.id);

function sectionBillType(section: SectionId): BillFormState["type"] | null {
  if (section === "op-billing") return "OP";
  if (section === "ip-billing") return "IP";
  if (section === "pharmacy-billing") return "Pharmacy";
  return null;
}

export default function ManagementPanel() {
  const [authenticated, setAuthenticated] = useState(false);
  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [activeSection, setActiveSection] = useState<SectionId>("op-billing");
  const [bills, setBills] = useState<Bill[]>([]);
  const [pharmacy, setPharmacy] = useState<import("@/types").PharmacyItem[]>([]);
  const [billForm, setBillForm] = useState<BillFormState>(createDefaultBillForm("OP"));
  const [editingBillId, setEditingBillId] = useState<string | null>(null);
  const [pharmacyForm, setPharmacyForm] = useState<StockFormState>(
    createDefaultStockForm()
  );
  const [editingStockId, setEditingStockId] = useState<string | null>(null);
  const [selectedBill, setSelectedBill] = useState<Bill | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [billSearchFilters, setBillSearchFilters] =
    useState<BillSearchFilters>(DEFAULT_BILL_SEARCH);
  const [billingSettings, setBillingSettings] = useState<BillingSettings>(
    DEFAULT_BILLING_SETTINGS
  );
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [settingsMessage, setSettingsMessage] = useState("");
  const appearance = useManagementDisplay();

  useEffect(() => {
    if (isManagementLoggedIn()) setAuthenticated(true);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = localStorage.getItem("aadarshini-mgmt-sidebar-open");
    if (saved !== null) setSidebarOpen(saved === "true");
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    localStorage.setItem("aadarshini-mgmt-sidebar-open", String(sidebarOpen));
  }, [sidebarOpen]);

  useEffect(() => {
    if (!authenticated) return;
    const section = new URLSearchParams(window.location.search).get("section");
    if (
      section &&
      allSectionIds.includes(section as SectionId)
    ) {
      setActiveSection(section as SectionId);
    }
  }, [authenticated]);

  useEffect(() => {
    if (authenticated) loadData();
  }, [authenticated]);

  useEffect(() => {
    const type = sectionBillType(activeSection);
    if (type && !editingBillId) {
      setBillForm(
        createDefaultBillForm(
          type,
          billingSettings.defaultGstPercent,
          billingSettings.serviceFees
        )
      );
      fetchNextPatientId();
    }
  }, [activeSection, editingBillId, billingSettings.defaultGstPercent]);

  const selectSection = (id: SectionId) => {
    if (id !== activeSection) {
      setEditingBillId(null);
      setEditingStockId(null);
      setPharmacyForm(createDefaultStockForm());
    }
    setActiveSection(id);
  };

  const handleSessionExpired = () => {
    clearManagementLoggedIn();
    setAuthenticated(false);
    alert("Session expired. Please log in again.");
  };

  const fetchNextPatientId = async () => {
    const res = await fetch("/api/bills/next-patient-id", { credentials: "include" });
    if (res.status === 401) {
      handleSessionExpired();
      return;
    }
    if (res.ok) {
      const { patientId } = await res.json();
      if (!editingBillId) {
        setBillForm((prev) => ({ ...prev, patientId }));
      }
    }
  };

  const loadData = async () => {
    const [billRes, pharmRes, settingsRes] = await Promise.all([
      fetch("/api/bills", { credentials: "include" }),
      fetch("/api/pharmacy", { credentials: "include" }),
      fetch("/api/billing-settings", { credentials: "include" }),
    ]);
    if (billRes.status === 401 || pharmRes.status === 401) {
      handleSessionExpired();
      return;
    }
    setBills(await billRes.json());
    setPharmacy(await pharmRes.json());
    if (settingsRes.ok) {
      setBillingSettings(await settingsRes.json());
    }
    await fetchNextPatientId();
  };

  const saveBillingSettings = async () => {
    setSettingsSaving(true);
    setSettingsMessage("");
    const res = await fetch("/api/billing-settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(billingSettings),
    });
    if (res.status === 401) {
      handleSessionExpired();
      setSettingsSaving(false);
      return;
    }
    if (res.ok) {
      const saved = await res.json();
      setBillingSettings(saved);
      setSettingsMessage("Settings saved!");
      setBillForm((prev) =>
        createDefaultBillForm(
          prev.type,
          saved.defaultGstPercent,
          saved.serviceFees
        )
      );
    } else {
      const data = await res.json().catch(() => ({}));
      setSettingsMessage(data.error || "Failed to save settings");
    }
    setSettingsSaving(false);
    setTimeout(() => setSettingsMessage(""), 4000);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await tryAuthLogin({ ...loginForm, type: "management" });
    if (ok) {
      setManagementLoggedIn();
      setAuthenticated(true);
    } else alert("Invalid credentials");
  };

  const handleLogout = async () => {
    try {
      await logoutWithAuth("management");
    } catch {
      // Clear local session even if cookie request fails
    }
    clearManagementLoggedIn();
    setAuthenticated(false);
    setLoginForm({ username: "", password: "" });
  };

  const saveBill = async () => {
    const isEdit = Boolean(editingBillId);
    const res = await fetch("/api/bills", {
      method: isEdit ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(
        isEdit ? { ...billForm, id: editingBillId } : billForm
      ),
    });
    if (res.status === 401) {
      handleSessionExpired();
      return;
    }
    if (res.ok) {
      const bill = await res.json();
      if (isEdit) {
        setBills(bills.map((b) => (b.id === bill.id ? bill : b)));
      } else {
        setBills([bill, ...bills]);
      }
      setBillForm(
        createDefaultBillForm(
          billForm.type,
          billingSettings.defaultGstPercent,
          billingSettings.serviceFees
        )
      );
      setEditingBillId(null);
      setSelectedBill(bill);
      if (!isEdit) {
        handlePrintBill(bill);
        printPrescription(bill);
        await fetchNextPatientId();
      }
    } else {
      const data = await res.json().catch(() => ({}));
      alert(data.error || `Failed to ${isEdit ? "update" : "create"} bill`);
    }
  };

  const deleteBill = async (id: string) => {
    if (!confirm("Delete this bill? This cannot be undone.")) return;
    const res = await fetch("/api/bills", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ id }),
    });
    if (res.status === 401) {
      handleSessionExpired();
      return;
    }
    if (res.ok) {
      setBills(bills.filter((b) => b.id !== id));
      if (editingBillId === id) {
        setEditingBillId(null);
        setBillForm(
        createDefaultBillForm(
          billForm.type,
          billingSettings.defaultGstPercent,
          billingSettings.serviceFees
        )
      );
      }
      if (selectedBill?.id === id) setSelectedBill(null);
    } else {
      const data = await res.json().catch(() => ({}));
      alert(data.error || "Failed to delete bill");
    }
  };

  const startEditBill = (bill: Bill) => {
    setEditingBillId(bill.id);
    setBillForm(billToForm(bill, billingSettings.serviceFees));
    const section =
      bill.type === "OP"
        ? "op-billing"
        : bill.type === "IP"
          ? "ip-billing"
          : "pharmacy-billing";
    setActiveSection(section);
  };

  const cancelBillEdit = () => {
    setEditingBillId(null);
    setBillForm(
      createDefaultBillForm(
        billForm.type,
        billingSettings.defaultGstPercent,
        billingSettings.serviceFees
      )
    );
    fetchNextPatientId();
  };

  const saveStock = async () => {
    const isEdit = Boolean(editingStockId);
    const res = await fetch("/api/pharmacy", {
      method: isEdit ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(
        isEdit ? { ...pharmacyForm, id: editingStockId } : pharmacyForm
      ),
    });
    if (res.status === 401) {
      handleSessionExpired();
      return;
    }
    if (res.ok) {
      const item = await res.json();
      if (isEdit) {
        setPharmacy(pharmacy.map((p) => (p.id === item.id ? item : p)));
      } else {
        setPharmacy([item, ...pharmacy]);
      }
      setPharmacyForm(createDefaultStockForm());
      setEditingStockId(null);
      printStockBill(item);
    } else {
      const data = await res.json().catch(() => ({}));
      alert(data.error || `Failed to ${isEdit ? "update" : "add"} stock`);
    }
  };

  const deleteStock = async (id: string) => {
    if (!confirm("Delete this stock entry?")) return;
    const res = await fetch("/api/pharmacy", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ id }),
    });
    if (res.status === 401) {
      handleSessionExpired();
      return;
    }
    if (res.ok) {
      setPharmacy(pharmacy.filter((p) => p.id !== id));
      if (editingStockId === id) {
        setEditingStockId(null);
        setPharmacyForm(createDefaultStockForm());
      }
    } else {
      const data = await res.json().catch(() => ({}));
      alert(data.error || "Failed to delete stock");
    }
  };

  const startEditStock = (item: import("@/types").PharmacyItem) => {
    setEditingStockId(item.id);
    setPharmacyForm(stockItemToForm(item));
    setActiveSection("stock");
  };

  const cancelStockEdit = () => {
    setEditingStockId(null);
    setPharmacyForm(createDefaultStockForm());
  };

  const getSectionCount = (id: SectionId) => {
    if (id === "op-billing") return bills.filter((b) => b.type === "OP").length;
    if (id === "ip-billing") return bills.filter((b) => b.type === "IP").length;
    if (id === "pharmacy-billing")
      return bills.filter((b) => b.type === "Pharmacy").length;
    if (id === "stock") return pharmacy.length;
    if (id === "bill-search") return bills.length;
    if (id === "invoices" || id === "gst") return bills.length;
    return null;
  };

  if (!authenticated) {
    return (
      <DashboardLogin
        theme="management"
        icon={LayoutDashboard}
        title="Hospital Management System"
        subtitle="OP / IP / Pharmacy billing · Stock · Prescription · UPI QR"
        username={loginForm.username}
        password={loginForm.password}
        onUsernameChange={(v) => setLoginForm({ ...loginForm, username: v })}
        onPasswordChange={(v) => setLoginForm({ ...loginForm, password: v })}
        onSubmit={handleLogin}
      />
    );
  }

  const activeMeta = sections.find((s) => s.id === activeSection)!;
  const billType = sectionBillType(activeSection);
  const filteredBills = billType
    ? bills.filter((b) => b.type === billType)
    : bills;
  const searchResults = filterBills(bills, billSearchFilters);
  const totalGST = bills.reduce((sum, b) => sum + b.gstAmount, 0);
  const totalRevenue = bills.reduce((sum, b) => sum + b.total, 0);

  const billingTitle =
    activeSection === "op-billing"
      ? "OP Billing"
      : activeSection === "ip-billing"
        ? "IP Billing"
        : "Pharmacy Billing";

  const managementTheme = portalThemes.management;

  const navItems = sections.map((s) => ({
    ...s,
    count: getSectionCount(s.id),
    countLabel: "records",
  }));

  const renderSidebarFooter = (onAfterAction?: () => void) => (
    <>
      <button
        type="button"
        onClick={() => {
          onAfterAction?.();
          handleLogout();
        }}
        className="w-full flex items-center justify-center gap-1.5 text-xs text-accent hover:bg-red-50 px-2 py-2 rounded-md transition-colors bg-white touch-manipulation min-h-9"
      >
        <LogOut className="w-3.5 h-3.5" /> Logout
      </button>
      <Link
        href="/admin"
        onClick={onAfterAction}
        className="text-[11px] text-secondary hover:underline flex items-center gap-1 px-1 py-1"
      >
        <ExternalLink className="w-3 h-3" /> Website Admin
      </Link>
      <Link
        href="/"
        target="_blank"
        onClick={onAfterAction}
        className="text-[11px] text-muted hover:text-primary flex items-center gap-1 px-1 py-1"
      >
        <ExternalLink className="w-3 h-3" /> View Website
      </Link>
    </>
  );

  return (
    <div
      className={`dashboard-shell min-h-screen flex flex-col ${managementTheme.pageBg} ${appearance.portalClassName}`}
      style={appearance.portalStyle}
    >
      <DashboardMobileDrawer
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        theme="management"
        portalSubtitle="Management · Dr. K. Badeshwarappa"
        navItems={navItems}
        activeId={activeSection}
        onSelect={(id) => selectSection(id as SectionId)}
        navMenuExtra={
          <ManagementDisplayMenu {...appearance.menuProps} variant="sidebar" />
        }
        footer={renderSidebarFooter(() => setMobileMenuOpen(false))}
      />

      <div className="flex flex-1 min-h-0 min-w-0">
        <DashboardSlidingSidebar
          open={sidebarOpen}
          theme="management"
          portalSubtitle="Management · Dr. K. Badeshwarappa"
          navItems={navItems}
          activeId={activeSection}
          onSelect={(id) => selectSection(id as SectionId)}
          navMenuExtra={
            <ManagementDisplayMenu {...appearance.menuProps} variant="sidebar" />
          }
          footer={renderSidebarFooter()}
        />

        <div className="flex-1 flex flex-col min-w-0">
        <DashboardTopBar
          theme="management"
          sectionTitle={activeMeta.label}
          sectionSubtitle="Aadarshini Hospital Management"
          brandSubtitle="Management · Dr. K. Badeshwarappa"
          brandNameSize="topbarLg"
          sectionIcon={activeMeta.icon}
          sectionColor={activeMeta.color}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          sideNav
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen((v) => !v)}
          actions={
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-sm bg-white/15 hover:bg-white/25 active:bg-white/30 px-4 py-2.5 rounded-lg min-h-11 touch-manipulation backdrop-blur-sm border border-white/20"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          }
        />

        <main className="flex-1 overflow-x-hidden overflow-y-auto dashboard-main scroll-smooth mgmt-compact">
          {billType && (
            <div className="max-w-6xl mx-auto w-full space-y-4 px-1 sm:px-0">
              <PatientBillForm
                title={editingBillId ? `Edit ${billingTitle}` : `Create ${billingTitle}`}
                form={billForm}
                editingId={editingBillId}
                symptomOptions={billingSettings.symptoms}
                commonDrugs={billingSettings.commonDrugs}
                serviceFees={billingSettings.serviceFees}
                defaultGstPercent={billingSettings.defaultGstPercent}
                onChange={setBillForm}
                onSubmit={saveBill}
                onCancel={cancelBillEdit}
              />
              <div className="card md:hidden">
                <h2 className="text-base font-bold mb-3">Recent Bills</h2>
                <div className="space-y-3 max-h-[60vh] overflow-y-auto scroll-smooth overscroll-contain">
                  {filteredBills.length === 0 ? (
                    <p className="text-muted text-sm text-center py-8">No bills yet</p>
                  ) : (
                    filteredBills.map((bill) => (
                      <div
                        key={bill.id}
                        className="border rounded-lg p-3 hover:border-secondary transition-colors"
                      >
                        <div className="flex justify-between gap-2 items-start">
                          <div className="min-w-0 flex-1">
                            <div className="flex justify-between gap-2">
                              <span className="font-bold">{bill.billNumber}</span>
                              <span className="text-primary font-bold">₹{bill.total}</span>
                            </div>
                            <p className="text-sm text-muted">
                              {bill.patientName} · {bill.visitDateTime || bill.createdAt}
                            </p>
                            {bill.patientDetails?.diagnosis && (
                              <p className="text-xs text-muted truncate">
                                {bill.patientDetails.diagnosis}
                              </p>
                            )}
                            <span
                              className={`text-xs px-2 py-0.5 rounded capitalize inline-block mt-1 ${
                                bill.paymentStatus === "paid"
                                  ? "bg-green-100 text-green-700"
                                  : "bg-yellow-100 text-yellow-700"
                              }`}
                            >
                              {bill.paymentStatus}
                            </span>
                          </div>
                        </div>
                        <div className="action-row mt-3 pt-2 border-t">
                          <button
                            type="button"
                            onClick={() => setSelectedBill(bill)}
                            className="flex items-center justify-center gap-1 text-sm px-3 py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 active:bg-slate-300 touch-manipulation min-h-11 flex-1 sm:flex-none"
                          >
                            <Eye className="w-4 h-4" /> View
                          </button>
                          <button
                            type="button"
                            onClick={() => startEditBill(bill)}
                            className="flex items-center justify-center gap-1 text-sm px-3 py-2.5 rounded-lg text-primary hover:bg-blue-50 active:bg-blue-100 touch-manipulation min-h-11 flex-1 sm:flex-none"
                          >
                            <Pencil className="w-4 h-4" /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteBill(bill.id)}
                            className="flex items-center justify-center gap-1 text-sm px-3 py-2.5 rounded-lg text-accent hover:bg-red-50 active:bg-red-100 touch-manipulation min-h-11 flex-1 sm:flex-none"
                          >
                            <Trash2 className="w-4 h-4" /> Delete
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {activeSection === "stock" && (
            <div className="max-w-6xl mx-auto w-full px-1 sm:px-0">
            <StockPurchaseForm
              form={pharmacyForm}
              pharmacy={pharmacy}
              drugCategories={billingSettings.drugCategories}
              editingId={editingStockId}
              onChange={setPharmacyForm}
              onSubmit={saveStock}
              onCancel={cancelStockEdit}
              onEdit={startEditStock}
              onDelete={deleteStock}
            />
            </div>
          )}

          {activeSection === "billing-settings" && (
            <div className="max-w-6xl mx-auto w-full px-1 sm:px-0">
            <BillingSettingsPanel
              settings={billingSettings}
              onChange={setBillingSettings}
              onSave={saveBillingSettings}
              saving={settingsSaving}
              message={settingsMessage}
            />
            </div>
          )}

          {activeSection === "bill-search" && (
            <div className="max-w-6xl mx-auto w-full px-1 sm:px-0">
            <BillSearchPanel
              filters={billSearchFilters}
              onChange={setBillSearchFilters}
              results={searchResults}
              onView={setSelectedBill}
              onEdit={startEditBill}
              onDelete={deleteBill}
            />
            </div>
          )}

          {activeSection === "gst" && (
            <div className="max-w-6xl mx-auto w-full space-y-4 px-1 sm:px-0">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
                <div className="card text-center py-3">
                  <IndianRupee className="w-5 h-5 text-primary mx-auto mb-1" />
                  <p className="dashboard-stat-number">₹{totalRevenue.toLocaleString()}</p>
                  <p className="text-muted text-xs">Total Revenue</p>
                </div>
                <div className="card text-center py-3">
                  <BarChart3 className="w-5 h-5 text-secondary mx-auto mb-1" />
                  <p className="dashboard-stat-number">₹{totalGST.toLocaleString()}</p>
                  <p className="text-muted text-xs">Total GST Collected</p>
                </div>
                <div className="card text-center py-3">
                  <Receipt className="w-5 h-5 text-green-600 mx-auto mb-1" />
                  <p className="dashboard-stat-number">{bills.length}</p>
                  <p className="text-muted text-xs">Total Bills</p>
                </div>
              </div>
              <div className="card">
                <h2 className="text-base font-bold mb-3">GST Report</h2>
                <div className="table-scroll hidden md:block">
                <table className="w-full text-sm min-w-[720px]">
                  <thead>
                    <tr className="border-b text-left bg-slate-50">
                      <th className="py-2 px-2">Bill No</th>
                      <th className="py-2 px-2">Type</th>
                      <th className="py-2 px-2">Patient</th>
                      <th className="py-2 px-2">Subtotal</th>
                      <th className="py-2 px-2">GST</th>
                      <th className="py-2 px-2">Total</th>
                      <th className="py-2 px-2">Date</th>
                      <th className="py-2 px-2">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bills.map((bill) => (
                      <tr key={bill.id} className="border-b hover:bg-slate-50">
                        <td className="py-2 px-2">{bill.billNumber}</td>
                        <td className="py-2 px-2">{bill.type}</td>
                        <td className="py-2 px-2">{bill.patientName}</td>
                        <td className="py-2 px-2">₹{bill.subtotal}</td>
                        <td className="py-2 px-2">₹{bill.gstAmount}</td>
                        <td className="py-2 px-2 font-bold">₹{bill.total}</td>
                        <td className="py-2 px-2">{bill.visitDateTime || bill.createdAt}</td>
                        <td className="py-2 px-2">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => startEditBill(bill)}
                              className="p-1.5 rounded-lg text-primary hover:bg-blue-50"
                              title="Edit"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteBill(bill.id)}
                              className="p-1.5 rounded-lg text-accent hover:bg-red-50"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                </div>
                <div className="md:hidden space-y-3">
                  {bills.map((bill) => (
                    <div
                      key={bill.id}
                      className="border rounded-lg p-3 hover:border-secondary transition-colors"
                    >
                      <div className="flex justify-between gap-2">
                        <span className="font-bold">{bill.billNumber}</span>
                        <span className="text-primary font-bold">₹{bill.total}</span>
                      </div>
                      <p className="text-sm text-muted mt-1">
                        {bill.patientName} · {bill.type}
                      </p>
                      <p className="text-xs text-muted mt-1">
                        Subtotal ₹{bill.subtotal} · GST ₹{bill.gstAmount}
                      </p>
                      <p className="text-xs text-muted">
                        {bill.visitDateTime || bill.createdAt}
                      </p>
                      <div className="action-row mt-3 pt-2 border-t">
                        <button
                          type="button"
                          onClick={() => startEditBill(bill)}
                          className="flex items-center justify-center gap-1 text-sm px-3 py-2.5 rounded-lg text-primary hover:bg-blue-50 touch-manipulation"
                        >
                          <Pencil className="w-4 h-4" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteBill(bill.id)}
                          className="flex items-center justify-center gap-1 text-sm px-3 py-2.5 rounded-lg text-accent hover:bg-red-50 touch-manipulation"
                        >
                          <Trash2 className="w-4 h-4" /> Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeSection === "invoices" && (
            <div className="max-w-6xl mx-auto w-full px-1 sm:px-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              {bills.length === 0 ? (
                <p className="text-muted col-span-full text-center py-12">No invoices yet</p>
              ) : (
                bills.map((bill) => {
                  const upiUrl =
                    bill.upiPaymentUrl ||
                    buildUpiPaymentUrl(bill.total, bill.billNumber);
                  const qrUrl = buildQrImageUrl(upiUrl, 120);
                  return (
                    <div key={bill.id} className="card">
                      <div className="flex justify-between mb-3">
                        <span className="font-bold">{bill.billNumber}</span>
                        <span
                          className={`text-xs px-2 py-0.5 rounded capitalize ${
                            bill.paymentStatus === "paid"
                              ? "bg-green-100 text-green-700"
                              : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          {bill.paymentStatus}
                        </span>
                      </div>
                      <p className="text-sm text-muted mb-2">
                        {bill.patientName} · {bill.type}
                      </p>
                      <p className="dashboard-stat-number-lg text-primary mb-2">₹{bill.total}</p>
                      <img
                        src={qrUrl}
                        alt="UPI QR"
                        className="w-28 h-28 mx-auto mb-3 border rounded-lg bg-white"
                      />
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          className="btn-outline flex-1 justify-center text-sm min-w-[100px]"
                          onClick={() => setSelectedBill(bill)}
                        >
                          <Download className="w-4 h-4" /> View
                        </button>
                        <button
                          type="button"
                          className="btn-outline flex-1 justify-center text-sm min-w-[100px]"
                          onClick={() => startEditBill(bill)}
                        >
                          <Pencil className="w-4 h-4" /> Edit
                        </button>
                        <button
                          type="button"
                          className="text-sm px-3 py-2 rounded-lg text-accent hover:bg-red-50 border border-accent/30"
                          onClick={() => deleteBill(bill.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
            </div>
          )}
        </main>
        </div>
      </div>

      {selectedBill && (
        <BillInvoiceView bill={selectedBill} onClose={() => setSelectedBill(null)} />
      )}
    </div>
  );
}
