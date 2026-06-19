export const ADMIN_LOGGED_IN_KEY = "adminLoggedIn";
export const MANAGEMENT_LOGGED_IN_KEY = "managementLoggedIn";

export function setAdminLoggedIn(): void {
  if (typeof window !== "undefined") {
    localStorage.setItem(ADMIN_LOGGED_IN_KEY, "true");
  }
}

export function isAdminLoggedIn(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(ADMIN_LOGGED_IN_KEY) === "true";
}

export function clearAdminLoggedIn(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem(ADMIN_LOGGED_IN_KEY);
  }
}

export function setManagementLoggedIn(): void {
  if (typeof window !== "undefined") {
    localStorage.setItem(MANAGEMENT_LOGGED_IN_KEY, "true");
  }
}

export function isManagementLoggedIn(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(MANAGEMENT_LOGGED_IN_KEY) === "true";
}

export function clearManagementLoggedIn(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem(MANAGEMENT_LOGGED_IN_KEY);
  }
}
