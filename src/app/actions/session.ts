"use server";

import { AuthError } from "next-auth";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { signIn, signOut } from "@/auth";
import { isAccountsEnabled } from "@/lib/integrations";
import { DEMO_COOKIE } from "@/lib/viewer";

export interface SignInState {
  error: string | null;
}

const destination = (value: FormDataEntryValue | null) => (value === "/admin" ? "/admin" : "/portal");

/** Email + password sign-in for students, faculty and the Director. */
export async function signInWithPassword(_previous: SignInState, formData: FormData): Promise<SignInState> {
  if (!isAccountsEnabled()) {
    return { error: "Accounts are not enabled yet. Please use the demonstration, or contact the Admissions Desk." };
  }
  const email = formData.get("email");
  const password = formData.get("password");
  if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
    return { error: "Please enter your email address and password." };
  }

  try {
    await signIn("credentials", { email, password, redirectTo: destination(formData.get("redirectTo")) });
    return { error: null };
  } catch (error) {
    if (error instanceof AuthError) return { error: "That email address and password do not match our records." };
    throw error; // redirects are thrown and must propagate
  }
}

/** Signs out of an account and leaves any demonstration. */
export async function signOutOfCanvas(formData: FormData): Promise<void> {
  const redirectTo = destination(formData.get("redirectTo"));
  (await cookies()).delete(DEMO_COOKIE);
  if (isAccountsEnabled()) await signOut({ redirectTo });
  redirect(redirectTo);
}
