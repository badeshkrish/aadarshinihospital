export interface HospitalContent {
  header: {
    hospitalName: string;
    logoText: string;
    emergencyNumber: string;
    navItems: { label: string; href: string }[];
  };
  hero: {
    tagline: string;
    subtitle: string;
    bannerImage: string;
    quickServices: { title: string; description: string; icon: string }[];
  };
  about: {
    introduction: string;
    vision: string;
    mission: string;
    chairmanName: string;
    chairmanMessage: string;
    achievements: string[];
  };
  departments: Department[];
  doctors: Doctor[];
  facilities: Facility[];
  services: Service[];
  statistics: Statistic[];
  whyChooseUs: WhyChooseItem[];
  googleReviews: GoogleReview;
  testimonials: Testimonial[];
  gallery: GalleryItem[];
  activitiesOffers?: ActivitiesOffersSettings;
  dailyActivities?: DailyActivity[];
  offers?: HospitalOffer[];
  seo?: SeoSettings;
  contact: {
    address: string;
    phone: string;
    email: string;
    mapEmbed: string;
    workingHours: string;
  };
  footer: {
    quickLinks: { label: string; href: string }[];
    socialMedia: { platform: string; url: string }[];
    copyright: string;
  };
}

export interface Department {
  id: string;
  name: string;
  description: string;
  icon: string;
}

export interface Doctor {
  id: string;
  name: string;
  photo: string;
  qualification: string;
  experience: string;
  specialization: string;
  departmentId: string;
}

export interface Facility {
  id: string;
  name: string;
  description: string;
  icon: string;
}

export interface Service {
  id: string;
  title: string;
  description: string;
  href: string;
  icon: string;
}

export interface Statistic {
  id: string;
  value: number;
  suffix: string;
  label: string;
  icon: string;
}

export interface WhyChooseItem {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export interface GoogleReview {
  rating: number;
  totalReviews: number;
  placeUrl: string;
  highlights: string[];
}

export interface Testimonial {
  id: string;
  patientName: string;
  review: string;
  rating: number;
  date: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  image: string;
  category: "hospital" | "doctors" | "events" | "videos";
  type: "image" | "video";
}

export interface ActivitiesOffersSettings {
  pageTitle: string;
  pageSubtitle: string;
  activitiesHeading: string;
  offersHeading: string;
}

export interface DailyActivity {
  id: string;
  title: string;
  description: string;
  schedule: string;
  icon: string;
  isActive: boolean;
}

export interface HospitalOffer {
  id: string;
  title: string;
  description: string;
  discountLabel: string;
  validUntil: string;
  terms: string;
  isActive: boolean;
  featured: boolean;
}

export interface Patient {
  id: string;
  patientId: string;
  name: string;
  email: string;
  phone: string;
  password: string;
  dateOfBirth: string;
  gender: string;
  address: string;
  registeredAt: string;
}

export interface SeoSettings {
  metaTitle: string;
  metaDescription: string;
  keywords: string;
  ogImage: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  phone?: string;
  email?: string;
  age?: string;
  symptoms?: string;
  source?: string;
  departmentId: string;
  departmentName: string;
  doctorId: string;
  doctorName: string;
  date: string;
  time: string;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  createdAt: string;
}

export interface LabReport {
  id: string;
  patientId: string;
  testName: string;
  date: string;
  result: string;
  status: string;
  fileUrl: string;
}

export interface Prescription {
  id: string;
  patientId: string;
  doctorName: string;
  date: string;
  medicines: string;
  notes: string;
}

export type PatientPrefix = "Mr" | "Mrs" | "Miss" | "Baby" | "Child" | "Master";

export interface PatientVitals {
  bp: string;
  weight: string;
  temperature: string;
  pulse: string;
  spo2: string;
}

export interface BillPatientDetails {
  patientId: string;
  prefix: PatientPrefix;
  name: string;
  age: string;
  sex: "Male" | "Female" | "Other";
  address: string;
  contactNo: string;
  symptoms: string[];
  diagnosis: string;
  vitals: PatientVitals;
  visitDate: string;
  visitTime: string;
}

export interface BillItem {
  name: string;
  quantity: number;
  price: number;
  gst: number;
  mealTiming?: "before_food" | "after_food" | "";
}

export interface Bill {
  id: string;
  billNumber: string;
  patientId: string;
  patientName: string;
  type: "OP" | "IP" | "Pharmacy";
  patientDetails?: BillPatientDetails;
  items: BillItem[];
  subtotal: number;
  gstAmount: number;
  total: number;
  paymentStatus: "paid" | "pending" | "partial";
  createdAt: string;
  visitDateTime?: string;
  qrCode: string;
  upiId: string;
  upiPaymentUrl?: string;
  prescriptionNotes?: string;
  doctorName?: string;
  doctorQualification?: string;
  doctorSpecialization?: string;
}

export interface PharmacyItem {
  id: string;
  supplierName: string;
  name: string;
  category: string;
  batchNo: string;
  quantity: number;
  freeQuantity: number;
  mfgDate: string;
  expiryDate: string;
  unitPrice: number;
  gst: number;
}

export interface FeeLineItem {
  name: string;
  amount: number;
}

export interface BillFormState {
  type: Bill["type"];
  paymentStatus: Bill["paymentStatus"];
  prefix: PatientPrefix;
  patientId: string;
  name: string;
  age: string;
  sex: BillPatientDetails["sex"];
  address: string;
  contactNo: string;
  symptoms: string[];
  diagnosis: string;
  vitals: PatientVitals;
  visitDate: string;
  visitTime: string;
  items: BillItem[];
  feeItems: FeeLineItem[];
  prescriptionNotes: string;
}
