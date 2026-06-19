import type { PatientPrefix } from "@/types";

export const HOSPITAL_UPI_ID = "badeshkrish1@ybl";
export const HOSPITAL_NAME = "Aadarshini Hospital";
export const HOSPITAL_PRINT_LOGO = "/images/hospital-logo.png";
export const HOSPITAL_UPI_QR = "/upi-qr.png";
export const HOSPITAL_TAGLINE = "Caring For You For Life";
export const HOSPITAL_ADDRESS =
  "Old Bus Stand, Vellisandai Main Road, Marandahalli, Tamil Nadu - 636806";
export const HOSPITAL_PHONE = "7010096929";
export const DEFAULT_DOCTOR = {
  name: "Dr. K. Badeshwarappa",
  qualification: "MBBS, PG Dip Paediatrics, MCC Diab.",
  specialization: "General Medicine, Paediatrics, Diabetology",
};

export const PATIENT_PREFIXES: PatientPrefix[] = [
  "Mr",
  "Mrs",
  "Miss",
  "Baby",
  "Child",
  "Master",
];

export const COMMON_SYMPTOMS = [
  "Fever",
  "Cold",
  "Cough",
  "Body Pain",
  "Headache",
  "Weakness",
  "Nausea",
  "Vomiting",
  "Diarrhea",
  "Constipation",
  "Chest Pain",
  "Breathlessness",
  "Sore Throat",
  "Abdominal Pain",
  "Joint Pain",
  "Back Pain",
  "Skin Rash",
  "Allergy",
  "Dizziness",
  "Burning Micturition",
  "T2DM",
  "HTN",
  "Diabetes",
  "Hypertension",
  "Loss of Appetite",
  "Insomnia",
  "Fatigue",
  "Wheezing",
];

export const DRUG_CATEGORIES = [
  "Antibiotic",
  "Analgesic",
  "Antipyretic",
  "Antihypertensive",
  "Antidiabetic",
  "Vitamin",
  "Syrup",
  "Injection",
  "Ointment",
  "Other",
];

export const MEAL_TIMING_OPTIONS = [
  { value: "", label: "— Timing —" },
  { value: "before_food", label: "Before Food" },
  { value: "after_food", label: "After Food" },
] as const;

export function mealTimingLabel(timing?: string): string {
  if (timing === "before_food") return "Before Food";
  if (timing === "after_food") return "After Food";
  return "";
}
