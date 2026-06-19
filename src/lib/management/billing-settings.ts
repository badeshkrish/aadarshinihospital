import {
  COMMON_SYMPTOMS,
  DEFAULT_DOCTOR,
  DRUG_CATEGORIES,
  HOSPITAL_NAME,
  HOSPITAL_UPI_ID,
} from "@/lib/management/constants";

export interface ServiceFeeOption {
  name: string;
  defaultPrice: number;
}

export interface BillingSettings {
  symptoms: string[];
  commonDrugs: string[];
  drugCategories: string[];
  serviceFees: ServiceFeeOption[];
  doctorName: string;
  doctorQualification: string;
  doctorSpecialization: string;
  hospitalName: string;
  upiId: string;
  defaultGstPercent: number;
  prescriptionFooterNote: string;
  billFooterNote: string;
}

export const DEFAULT_BILLING_SETTINGS: BillingSettings = {
  symptoms: [...COMMON_SYMPTOMS],
  commonDrugs: [
    "Paracetamol",
    "Ibuprofen",
    "Amoxicillin",
    "Azithromycin",
    "Cetirizine",
    "Pantoprazole",
    "Metformin",
    "Amlodipine",
    "ORS",
    "Vitamin B Complex",
  ],
  drugCategories: [...DRUG_CATEGORIES],
  serviceFees: [
    { name: "Doctor Fee", defaultPrice: 300 },
    { name: "Dressing Fee", defaultPrice: 100 },
    { name: "Suturing Fee", defaultPrice: 500 },
    { name: "Nebulization Fee", defaultPrice: 150 },
    { name: "Injection Fee", defaultPrice: 50 },
    { name: "ECG Fee", defaultPrice: 200 },
    { name: "Others", defaultPrice: 0 },
  ],
  doctorName: DEFAULT_DOCTOR.name,
  doctorQualification: DEFAULT_DOCTOR.qualification,
  doctorSpecialization: DEFAULT_DOCTOR.specialization,
  hospitalName: HOSPITAL_NAME,
  upiId: HOSPITAL_UPI_ID,
  defaultGstPercent: 0,
  prescriptionFooterNote: "",
  billFooterNote: "Thank you for visiting Aadarshini Hospital",
};

export function normalizeBillingSettings(
  input: Partial<BillingSettings> | null | undefined
): BillingSettings {
  const base = DEFAULT_BILLING_SETTINGS;
  if (!input) return base;

  const unique = (arr: string[] | undefined, fallback: string[]) =>
    [...new Set((arr ?? fallback).map((s) => s.trim()).filter(Boolean))];

  const normalizeServiceFees = (
    fees: ServiceFeeOption[] | undefined,
    fallback: ServiceFeeOption[]
  ): ServiceFeeOption[] => {
    const source = fees?.length ? fees : fallback;
    const seen = new Set<string>();
    const result: ServiceFeeOption[] = [];
    for (const fee of source) {
      const name = fee.name?.trim();
      if (!name) continue;
      const key = name.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      result.push({
        name,
        defaultPrice: Math.max(0, Number(fee.defaultPrice) || 0),
      });
    }
    return result.length ? result : fallback;
  };

  return {
    symptoms: unique(input.symptoms, base.symptoms),
    commonDrugs: unique(input.commonDrugs, base.commonDrugs),
    drugCategories: unique(input.drugCategories, base.drugCategories),
    serviceFees: normalizeServiceFees(input.serviceFees, base.serviceFees),
    doctorName: input.doctorName?.trim() || base.doctorName,
    doctorQualification:
      input.doctorQualification?.trim() || base.doctorQualification,
    doctorSpecialization:
      input.doctorSpecialization?.trim() || base.doctorSpecialization,
    hospitalName: input.hospitalName?.trim() || base.hospitalName,
    upiId: input.upiId?.trim() || base.upiId,
    defaultGstPercent:
      typeof input.defaultGstPercent === "number"
        ? Math.max(0, Math.min(100, input.defaultGstPercent))
        : base.defaultGstPercent,
    prescriptionFooterNote:
      input.prescriptionFooterNote?.trim() ?? base.prescriptionFooterNote,
    billFooterNote: input.billFooterNote?.trim() ?? base.billFooterNote,
  };
}
