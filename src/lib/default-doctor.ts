import type { Doctor } from "@/types";

export const DEFAULT_DOCTOR_ID = "doc-6";

export function findDefaultDoctor(doctors: Doctor[]): Doctor | undefined {
  return (
    doctors.find((d) => d.id === DEFAULT_DOCTOR_ID) ||
    doctors.find((d) => d.name.toLowerCase().includes("badeshwarapp"))
  );
}

export function getDefaultDoctorAssignment(doctors: Doctor[]): {
  doctorId: string;
  doctorName: string;
} {
  const doctor = findDefaultDoctor(doctors);
  return {
    doctorId: doctor?.id || DEFAULT_DOCTOR_ID,
    doctorName: doctor?.name || "Dr. K. Badeshwarappa",
  };
}
