"use server";

import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";

export async function loginAction(_: { error?: string } | null, fd: FormData): Promise<{ error?: string } | null> {
  try {
    await signIn("credentials", { email: String(fd.get("email") ?? ""), password: String(fd.get("password") ?? ""), redirectTo: "/admin" });
    return null;
  } catch (e) {
    if (e instanceof AuthError) {
      return { error: (e as AuthError & { code?: string }).code === "rate_limited" ? "Too many attempts. Please wait 15 minutes and try again." : "Incorrect email or password." };
    }
    throw e; // redirect on success
  }
}

export async function logoutAction() {
  await signOut({ redirectTo: "/admin/login" });
}
