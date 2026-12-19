"use server";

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
import { placeStudentInTeacherLedClass } from "@/lib/portal/allocation";
import { createClient } from "@/lib/supabase/server";
import { supabaseServiceRoleKey } from "@/lib/supabase/env";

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
  const intendedRole = String(formData.get("role_intent") ?? "");
  if (!isOneOf(SIGN_UP_ROLES, intendedRole)) {
    return { error: "Choose Student or Teacher to continue." };
  }
  if (!email || !password) return { error: "Enter your email and password." };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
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

  if (role !== intendedRole) {
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) redirect(ROLE_HOME[role]);

    if (role === "admin") {
      return {
        error:
          "Administrator accounts use the separate administrator sign-in page.",
      };
    }

    const roleLabel = role === "teacher" ? "Teacher" : "Student";
    return {
      error: `This is a ${roleLabel.toLowerCase()} account. Choose ${roleLabel} above and sign in again.`,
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
  const confirmEmail = readText(formData, "confirm_email", 254).toLowerCase();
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
  if (email !== confirmEmail)
    return { error: "The email addresses do not match. Check them carefully." };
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

  if (!supabaseServiceRoleKey) return { error: GENERIC_SIGN_UP_ERROR };

  // Create confirmed accounts on the server so signup does not depend on
  // Supabase email-confirmation settings or redirect URLs.
  const admin = createAdminClient();
  const { data: created, error: createError } =
    await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        full_name: fullName,
        registration_intent: role,
        programme,
        matric_no: matricNo,
        gender,
        department,
        faculty,
        academic_level: academicLevel,
      },
    });

  if (createError || !created.user) {
    if (createError?.status === 429) return { error: TOO_MANY_ATTEMPTS };
    if (createError?.code === "weak_password") {
      return { error: createError.message };
    }
    if (
      createError?.message.toLowerCase().includes("already been registered")
    ) {
      return { error: "That email is already registered. Sign in instead." };
    }
    return { error: GENERIC_SIGN_UP_ERROR };
  }

  const { error: profileError } = await admin.from("profiles").upsert({
    id: created.user.id,
    full_name: fullName,
    email,
    matric_no: matricNo || null,
    gender: gender || null,
    department: role === "student" ? department || null : null,
    faculty: role === "student" ? faculty || null : null,
    academic_level: role === "student" ? academicLevel || null : null,
    role,
  });

  if (profileError) {
    await admin.auth.admin.deleteUser(created.user.id);
    return { error: GENERIC_SIGN_UP_ERROR };
  }

  if (role === "student") {
    try {
      await placeStudentInTeacherLedClass(
        created.user.id,
        programme as (typeof PROGRAMME_IDS)[number],
      );
    } catch {
      await admin.auth.admin.deleteUser(created.user.id);
      return { error: GENERIC_SIGN_UP_ERROR };
    }
  }

  const supabase = await createClient();
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (signInError) return { error: GENERIC_SIGN_UP_ERROR };

  redirect(ROLE_HOME[role]);
}

const ADMIN_NOT_CONFIGURED_ERROR =
  "Administrator sign-in is not configured on the Next.js server. Add the Supabase service-role key to the app hosting environment.";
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
  if (!supabaseServiceRoleKey) return { error: ADMIN_NOT_CONFIGURED_ERROR };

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
