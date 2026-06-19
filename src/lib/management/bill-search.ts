import type { Bill } from "@/types";

export type BillSearchField =
  | "all"
  | "patientId"
  | "name"
  | "age"
  | "drugName"
  | "billNumber"
  | "diagnosis";

export type BillSearchMatchMode = "contains" | "exact";

export interface BillSearchFilters {
  field: BillSearchField;
  query: string;
  date: string;
  month: string;
  year: string;
  billType: "all" | Bill["type"];
  matchMode: BillSearchMatchMode;
}

export const DEFAULT_BILL_SEARCH: BillSearchFilters = {
  field: "all",
  query: "",
  date: "",
  month: "",
  year: "",
  billType: "all",
  matchMode: "contains",
};

export const BILL_SEARCH_FIELD_OPTIONS: { id: BillSearchField; label: string }[] = [
  { id: "all", label: "All Fields" },
  { id: "patientId", label: "Patient ID" },
  { id: "name", label: "Patient Name" },
  { id: "age", label: "Age" },
  { id: "drugName", label: "Drug / Item Name" },
  { id: "billNumber", label: "Bill Number" },
  { id: "diagnosis", label: "Diagnosis" },
];

const MONTH_OPTIONS = [
  { value: "", label: "Any month" },
  { value: "1", label: "January" },
  { value: "2", label: "February" },
  { value: "3", label: "March" },
  { value: "4", label: "April" },
  { value: "5", label: "May" },
  { value: "6", label: "June" },
  { value: "7", label: "July" },
  { value: "8", label: "August" },
  { value: "9", label: "September" },
  { value: "10", label: "October" },
  { value: "11", label: "November" },
  { value: "12", label: "December" },
];

export { MONTH_OPTIONS };

export function parseBillVisitDate(bill: Bill): Date | null {
  const visitDate = bill.patientDetails?.visitDate?.trim();
  if (visitDate) {
    const d = new Date(`${visitDate}T12:00:00`);
    if (!Number.isNaN(d.getTime())) return d;
  }

  const visitDateTime = bill.visitDateTime?.trim();
  if (visitDateTime) {
    const datePart = visitDateTime.split(/[T\s]/)[0];
    const d = new Date(`${datePart}T12:00:00`);
    if (!Number.isNaN(d.getTime())) return d;
  }

  if (bill.createdAt) {
    const d = new Date(bill.createdAt);
    if (!Number.isNaN(d.getTime())) return d;
  }

  return null;
}

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

function textMatches(
  value: string | undefined,
  query: string,
  mode: BillSearchMatchMode
): boolean {
  if (!query) return true;
  const v = normalize(value ?? "");
  const q = normalize(query);
  if (!v) return false;
  return mode === "exact" ? v === q : v.includes(q);
}

function billMatchesField(
  bill: Bill,
  field: BillSearchField,
  query: string,
  mode: BillSearchMatchMode
): boolean {
  if (!query.trim()) return true;

  const patientId = bill.patientId || bill.patientDetails?.patientId || "";
  const patientName = bill.patientName || "";
  const detailName = bill.patientDetails?.name || "";
  const age = bill.patientDetails?.age || "";
  const diagnosis = bill.patientDetails?.diagnosis || "";
  const drugNames = bill.items.map((i) => i.name).join(" ");

  switch (field) {
    case "patientId":
      return textMatches(patientId, query, mode);
    case "name":
      return (
        textMatches(patientName, query, mode) ||
        textMatches(detailName, query, mode)
      );
    case "age":
      return textMatches(age, query, mode);
    case "drugName":
      return bill.items.some((item) => textMatches(item.name, query, mode));
    case "billNumber":
      return textMatches(bill.billNumber, query, mode);
    case "diagnosis":
      return textMatches(diagnosis, query, mode);
    case "all":
    default:
      return (
        textMatches(patientId, query, mode) ||
        textMatches(patientName, query, mode) ||
        textMatches(detailName, query, mode) ||
        textMatches(age, query, mode) ||
        textMatches(bill.billNumber, query, mode) ||
        textMatches(diagnosis, query, mode) ||
        textMatches(drugNames, query, mode) ||
        bill.items.some((item) => textMatches(item.name, query, mode))
      );
  }
}

function billMatchesDateFilters(
  bill: Bill,
  date: string,
  month: string,
  year: string
): boolean {
  const visit = parseBillVisitDate(bill);
  if (!visit) {
    if (date || month || year) return false;
    return true;
  }

  if (date) {
    const target = date.slice(0, 10);
    const billDate = visit.toISOString().slice(0, 10);
    if (billDate !== target) return false;
  }

  if (month) {
    const m = Number(month);
    if (!Number.isNaN(m) && visit.getMonth() + 1 !== m) return false;
  }

  if (year) {
    const y = Number(year);
    if (!Number.isNaN(y) && visit.getFullYear() !== y) return false;
  }

  return true;
}

export function filterBills(bills: Bill[], filters: BillSearchFilters): Bill[] {
  return bills.filter((bill) => {
    if (filters.billType !== "all" && bill.type !== filters.billType) {
      return false;
    }

    if (
      !billMatchesDateFilters(bill, filters.date, filters.month, filters.year)
    ) {
      return false;
    }

    return billMatchesField(
      bill,
      filters.field,
      filters.query,
      filters.matchMode
    );
  });
}

export function hasActiveBillSearch(filters: BillSearchFilters): boolean {
  return Boolean(
    filters.query.trim() ||
      filters.date ||
      filters.month ||
      filters.year ||
      filters.billType !== "all"
  );
}
