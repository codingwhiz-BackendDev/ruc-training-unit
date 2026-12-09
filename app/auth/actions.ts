"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  ACADEMIC_LEVELS,
  GENDERS,
  PROGRAMME_IDS,
  ROLE_HOME,
  ROLES,
  isOneOf,
} from "@/lib/portal/constants";
import { createAdminClient } from "@/lib/supabase/admin";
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

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", data.user.id)
    .maybeSingle();

  if (profileError) {
    return {
      error:
        "Your Supabase sign-in succeeded, but we could not read your portal role. Check the profiles table permissions and RLS policies.",
    };
  }
  if (!profile) {
    return {
      error:
        "Your Supabase sign-in succeeded, but no matching profiles row was found. Ask the portal owner to create your profile and assign the admin role.",
    };
  }
  const role = String(profile.role);
  if (!isOneOf(ROLES, role)) {
    return {
      error:
        "Your profile has an unrecognized role. Ask the portal owner to correct your role in the profiles table.",
    };
  }

  redirect(ROLE_HOME[role]);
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
  const forwardedHost =
    requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");
  const forwardedProto = requestHeaders.get("x-forwarded-proto") ?? "https";
  const requestOrigin = requestHeaders.get("origin");
  const derivedOrigin = forwardedHost
    ? `${forwardedProto}://${forwardedHost}`
    : requestOrigin;
  const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(
    /\/$/,
    "",
  );
  const siteUrl = configuredSiteUrl?.startsWith("http")
    ? configuredSiteUrl
    : (derivedOrigin ?? "http://localhost:3000");
  const supabase = await createClient();

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${siteUrl}/auth/callback?next=${encodeURIComponent("/student")}`,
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

const ADMIN_NOT_CONFIGURED_ERROR =
  "Administrator sign-in is not configured on the Next.js server. Set SUPABASE_SERVICE_ROLE_KEY in the app hosting environment.";
const ADMIN_SETUP_ERROR =
  "We could not create the administrator account. Try again.";
const ADMIN_SIGN_IN_FAILED_ERROR =
  "Invalid administrator username or password.";
const ADMIN_USERNAME_PATTERN = /^[a-z0-9][a-z0-9._-]{2,39}$/;

function adminEmailForUsername(username: string) {
  return `${username}@ruc-training.internal`;
}

export async function adminSignInAction(
  _previous: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceRoleKey) return { error: ADMIN_NOT_CONFIGURED_ERROR };

  const username = readText(formData, "username", 40).toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!ADMIN_USERNAME_PATTERN.test(username)) {
    return {
      error:
        "Use 3–40 characters: letters, numbers, dots, hyphens or underscores.",
    };
  }
  if (password.length < 8 || password.length > 72) {
    return { error: "Use a password between 8 and 72 characters." };
  }

  const email = adminEmailForUsername(username);
  const admin = createAdminClient();
  const { data: existingProfile, error: profileError } = await admin
    .from("profiles")
    .select("id, role")
    .eq("email", email)
    .maybeSingle();
  if (profileError) return { error: ADMIN_SETUP_ERROR };
  if (existingProfile && existingProfile.role !== "admin") {
    return {
      error: "That username is already reserved by another portal account.",
    };
  }
  if (!existingProfile) {
    const { count, error: adminCountError } = await admin
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("role", "admin");
    if (adminCountError) return { error: ADMIN_SETUP_ERROR };
    if ((count ?? 0) > 0) return { error: ADMIN_SIGN_IN_FAILED_ERROR };
  }

  let userId = existingProfile?.id;
  if (userId) {
    const { data: authUser, error: authUserError } =
      await admin.auth.admin.getUserById(userId);
    if (authUserError || !authUser.user) {
      await admin.from("profiles").delete().eq("id", userId);
      userId = undefined;
    }
  }
  if (!userId) {
    const { data: created, error: createError } =
      await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { full_name: username, role: "admin" },
      });
    if (createError || !created.user) {
      return { error: ADMIN_SETUP_ERROR };
    }
    userId = created.user.id;

    const { error: insertError } = await admin.from("profiles").upsert({
      id: userId,
      email,
      full_name: username,
      role: "admin",
    });
    if (insertError) return { error: ADMIN_SETUP_ERROR };
  }

  const supabase = await createClient();
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (signInError) return { error: ADMIN_SIGN_IN_FAILED_ERROR };

  redirect(ROLE_HOME.admin);
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
