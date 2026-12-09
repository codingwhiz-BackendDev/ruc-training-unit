"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  ACADEMIC_LEVELS,
  GENDERS,
  PROGRAMME_IDS,
  ROLE_HOME,
  isOneOf,
  type Role,
} from "@/lib/portal/constants";
import { createClient } from "@/lib/supabase/server";

export type AuthFormState = { error?: string } | undefined;

const TOO_MANY_ATTEMPTS =
  "Too many attempts. Wait a few minutes and try again.";
const SIGN_UP_ROLES = ["student", "teacher"] as const;
const GENERIC_SIGN_UP_ERROR =
  "We could not create your account. Try again, or sign in if you already registered.";

function readText(formData: FormData, key: string, maxLength: number) {
  return String(formData.get(key) ?? "")
    .trim()
    .slice(0, maxLength);
}

export async function signInAction(
  _previous: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = readText(formData, "email", 254).toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Enter your email and password." };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    if (error.code === "email_not_confirmed") {
      return {
        error:
          "Confirm your email address first. Open the link we sent you, then sign in.",
      };
    }
    if (error.status === 429) return { error: TOO_MANY_ATTEMPTS };
    return { error: "Invalid email or password." };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .maybeSingle();
  if (!profile) redirect("/auth/error");

  redirect(ROLE_HOME[profile.role as Role]);
}

export async function signUpAction(
  _previous: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const fullName = readText(formData, "full_name", 120);
  const email = readText(formData, "email", 254).toLowerCase();
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirm_password") ?? "");
  const role = String(formData.get("role") ?? "");
  const programme = String(formData.get("programme") ?? "");
  const matricNo = readText(formData, "matric_no", 30);
  const gender = String(formData.get("gender") ?? "");
  const academicLevel = String(formData.get("academic_level") ?? "");
  const department = readText(formData, "department", 120);
  const faculty = readText(formData, "faculty", 120);

  if (fullName.length < 3) return { error: "Enter your full name." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return { error: "Enter a valid email address." };
  if (password.length < 8 || password.length > 72) {
    return { error: "Use a password between 8 and 72 characters." };
  }
  if (password !== confirmPassword)
    return { error: "The passwords do not match." };
  if (!isOneOf(SIGN_UP_ROLES, role)) {
    return {
      error:
        "Choose Student or Teacher. Admin accounts are provisioned by an existing administrator.",
    };
  }
  if (role === "student" && !isOneOf(PROGRAMME_IDS, programme)) {
    return { error: "Choose the programme you are registering for." };
  }
  if (role === "teacher" && programme && !isOneOf(PROGRAMME_IDS, programme)) {
    return { error: "Choose a valid programme." };
  }
  if (matricNo && !/^[A-Za-z0-9/-]{3,30}$/.test(matricNo)) {
    return {
      error:
        "Matric number may contain only letters, numbers, slashes and hyphens.",
    };
  }
  if (gender && !isOneOf(GENDERS, gender))
    return { error: "Choose a valid gender option." };
  if (role === "student" && !isOneOf(ACADEMIC_LEVELS, academicLevel)) {
    return { error: "Choose your academic level." };
  }
  if (
    role === "teacher" &&
    academicLevel &&
    !isOneOf(ACADEMIC_LEVELS, academicLevel)
  ) {
    return { error: "Choose a valid academic level." };
  }

  const requestHeaders = await headers();
  const origin =
    requestHeaders.get("origin") ??
    `https://${requestHeaders.get("host") ?? ""}`;
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? origin;
  const supabase = await createClient();

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${siteUrl}/auth/callback`,
      data: {
        full_name: fullName,
        registration_intent: role,
        programme,
        matric_no: matricNo,
        gender,
        department,
        faculty,
        academic_level: academicLevel,
      },
    },
  });

  if (error) {
    if (error.status === 429) return { error: TOO_MANY_ATTEMPTS };
    if (error.code === "weak_password") return { error: error.message };
    return { error: GENERIC_SIGN_UP_ERROR };
  }

  redirect(
    role === "teacher"
      ? "/auth/sign-up-success?intent=teacher"
      : "/auth/sign-up-success",
  );
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
