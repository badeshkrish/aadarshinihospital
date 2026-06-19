"use client";

import { useRouter } from "next/navigation";

export const ADMIN_PASSWORD = "Aadarshini123";

export function useAdminLogin() {
  const router = useRouter();

  return () => {
    const password = prompt("Enter Admin Password");

    if (password === ADMIN_PASSWORD) {
      router.push("/admin");
    } else if (password !== null) {
      alert("Access Denied");
    }
  };
}
