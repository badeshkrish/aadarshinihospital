import axios from "axios";

export type AuthType = "admin" | "management";

export interface AuthLoginPayload {
  username: string;
  password: string;
  type?: AuthType;
}

export interface AuthLoginResponse {
  success: boolean;
  role: AuthType;
}

export async function loginWithAuth(
  payload: AuthLoginPayload
): Promise<AuthLoginResponse> {
  const { data } = await axios.post<AuthLoginResponse>(
    "/api/auth",
    {
      username: payload.username,
      password: payload.password,
      type: payload.type ?? "admin",
    },
    { withCredentials: true }
  );
  return data;
}

export async function tryAuthLogin(payload: AuthLoginPayload): Promise<boolean> {
  try {
    await loginWithAuth(payload);
    return true;
  } catch {
    return false;
  }
}

export async function logoutWithAuth(type: AuthType = "admin"): Promise<void> {
  await axios.delete("/api/auth", {
    data: { type },
    withCredentials: true,
  });
}
