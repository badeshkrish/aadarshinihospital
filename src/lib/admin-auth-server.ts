export const ADMIN_SESSION_COOKIE = "admin_session";
export const MANAGEMENT_SESSION_COOKIE = "management_session";

export const ADMIN_CREDENTIALS = {
  username: "admin",
  password: "Aadarshini@2026",
};

export const MANAGEMENT_CREDENTIALS = {
  username: "hospital",
  password: "hospital123",
};

export function verifyAdminCredentials(username: string, password: string): boolean {
  return (
    username === ADMIN_CREDENTIALS.username &&
    password === ADMIN_CREDENTIALS.password
  );
}

export function verifyManagementCredentials(
  username: string,
  password: string
): boolean {
  return (
    username === MANAGEMENT_CREDENTIALS.username &&
    password === MANAGEMENT_CREDENTIALS.password
  );
}
