"use server";

import { redirect } from "next/navigation";
import {
  ACADEMIC_LEVELS,
  GENDERS,
  PROGRAMME_LABELS,
  PROGRAMME_IDS,
  REQUIRED_CERTIFICATE_PROGRAMMES,
  ROLE_HOME,
  ROLES,
  isOneOf,
} from "@/lib/portal/constants";
import type { ProgrammeId } from "@/lib/portal/constants";
import { createAdminClient } from "@/lib/supabase/admin";
import { placeStudentInTeacherLedClass } from "@/lib/portal/allocation";
import { createClient } from "@/lib/supabase/server";
import { supabaseServiceRoleKey, supabaseUrl } from "@/lib/supabase/env";

export type AuthFormState = { error?: string } | undefined;

const TOO_MANY_ATTEMPTS =
  "Too many attempts. Wait a few minutes and try again.";
const SIGN_UP_ROLES = ["student", "teacher"] as const;
const GENERIC_SIGN_UP_ERROR =
  "We could not create your account. Try again, or sign in if you already registered.";
const CERTIFICATE_BUCKET = "training-certificates";
const MAX_CERTIFICATE_BYTES = 5 * 1024 * 1024;
const APPOINTMENT_ROLES = ["head", "assistant"] as const;
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type CertificateUpload = {
  programmeId: ProgrammeId;
  file: File;
  contentType: "image/jpeg" | "image/png" | "image/webp";
  extension: "jpg" | "png" | "webp";
};

function readText(formData: FormData, key: string, maxLength: number) {
  return String(formData.get(key) ?? "")
    .trim()
    .slice(0, maxLength);
}

async function readCertificate(
  formData: FormData,
  programmeId: ProgrammeId,
): Promise<{ certificate: CertificateUpload } | { error: string }> {
  const label = PROGRAMME_LABELS[programmeId];
  const value = formData.get(`${programmeId}_certificate`);
  if (!(value instanceof File) || value.size === 0) {
    return { error: `Upload your ${label} certificate image.` };
  }
  if (value.size > MAX_CERTIFICATE_BYTES) {
    return { error: "Certificate images must be 5 MB or smaller." };
  }

  const signature = new Uint8Array(await value.slice(0, 12).arrayBuffer());
  let contentType: CertificateUpload["contentType"] | null = null;
  let extension: CertificateUpload["extension"] | null = null;
  if (
    signature[0] === 0xff &&
    signature[1] === 0xd8 &&
    signature[2] === 0xff
  ) {
    contentType = "image/jpeg";
    extension = "jpg";
  } else if (
    signature[0] === 0x89 &&
    signature[1] === 0x50 &&
    signature[2] === 0x4e &&
    signature[3] === 0x47 &&
    signature[4] === 0x0d &&
    signature[5] === 0x0a &&
    signature[6] === 0x1a &&
    signature[7] === 0x0a
  ) {
    contentType = "image/png";
    extension = "png";
  } else if (
    String.fromCharCode(...signature.slice(0, 4)) === "RIFF" &&
    String.fromCharCode(...signature.slice(8, 12)) === "WEBP"
  ) {
    contentType = "image/webp";
    extension = "webp";
  }

  if (
    !contentType ||
    !extension ||
    (value.type && value.type !== contentType)
  ) {
    return { error: "Use a valid JPG, PNG or WebP certificate image." };
  }
  return { certificate: { programmeId, file: value, contentType, extension } };
}

async function cleanUpSignup(
  admin: ReturnType<typeof createAdminClient>,
  userId: string,
  uploadedPaths: string[],
) {
  if (uploadedPaths.length > 0) {
    const { error } = await admin.storage
      .from(CERTIFICATE_BUCKET)
      .remove(uploadedPaths);
    if (error) {
      console.error("Could not remove uploaded signup certificates.", error);
    }
  }
  const { error } = await admin.auth.admin.deleteUser(userId);
  if (error) {
    console.error("Could not remove an incomplete signup account.", error);
  }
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
  const teacherClassId = readText(formData, "teacher_class_id", 64);
  const teacherAppointmentRole = String(
    formData.get("teacher_appointment_role") ?? "",
  );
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
  if (
    role === "teacher" &&
    (!UUID_PATTERN.test(teacherClassId) ||
      !isOneOf(APPOINTMENT_ROLES, teacherAppointmentRole))
  ) {
    return { error: "Choose an active class and a teaching role." };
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

  const validatedCertificates: CertificateUpload[] = [];
  if (role === "student" && isOneOf(PROGRAMME_IDS, programme)) {
    if (
      programme === "believers" &&
      formData.get("affirm_saved") !== "on"
    ) {
      return {
        error: "Confirm that you are saved to register for Believers Class.",
      };
    }
    for (const previousProgramme of REQUIRED_CERTIFICATE_PROGRAMMES[
      programme
    ]) {
      if (formData.get(`completed_${previousProgramme}`) !== "on") {
        return {
          error: `Confirm that you completed ${PROGRAMME_LABELS[previousProgramme]}.`,
        };
      }
      const result = await readCertificate(formData, previousProgramme);
      if ("error" in result) return { error: result.error };
      validatedCertificates.push(result.certificate);
    }
  }

  if (!supabaseUrl || !supabaseServiceRoleKey) {
    return { error: GENERIC_SIGN_UP_ERROR };
  }

  // Create confirmed accounts on the server so signup does not depend on
  // Supabase email-confirmation settings or redirect URLs.
  const admin = createAdminClient();
  if (role === "teacher") {
    const { data: classRow, error: classError } = await admin
      .from("classes")
      .select("id")
      .eq("id", teacherClassId)
      .eq("is_active", true)
      .maybeSingle();
    if (classError) {
      console.error("Could not verify the teacher's selected class.", classError);
      return { error: "The class list could not be verified. Please try again." };
    }
    if (!classRow) {
      return {
        error: "That class is no longer active. Choose another class.",
      };
    }
  }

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

  const uploadedPaths: string[] = [];
  const prerequisiteCertificates: Partial<Record<ProgrammeId, string>> = {};
  for (const certificate of validatedCertificates) {
    const path = `${created.user.id}/${programme}/${certificate.programmeId}-${crypto.randomUUID()}.${certificate.extension}`;
    const { error: uploadError } = await admin.storage
      .from(CERTIFICATE_BUCKET)
      .upload(path, certificate.file, {
        contentType: certificate.contentType,
        upsert: false,
      });
    if (uploadError) {
      console.error("Could not upload a prerequisite certificate.", uploadError);
      await cleanUpSignup(admin, created.user.id, uploadedPaths);
      return {
        error: "We could not save your certificate image. Please try again.",
      };
    }
    uploadedPaths.push(path);
    prerequisiteCertificates[certificate.programmeId] = path;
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
    console.error("Could not create the signup profile.", profileError);
    await cleanUpSignup(admin, created.user.id, uploadedPaths);
    return { error: GENERIC_SIGN_UP_ERROR };
  }

  if (role === "student") {
    const studentProgramme = isOneOf(PROGRAMME_IDS, programme)
      ? programme
      : null;
    if (!studentProgramme) {
      await cleanUpSignup(admin, created.user.id, uploadedPaths);
      return { error: "Choose the programme you are registering for." };
    }
    try {
      await placeStudentInTeacherLedClass(
        created.user.id,
        studentProgramme,
        prerequisiteCertificates,
      );
    } catch (error) {
      console.error("Could not enroll the new student.", error);
      await cleanUpSignup(admin, created.user.id, uploadedPaths);
      return { error: GENERIC_SIGN_UP_ERROR };
    }
  } else {
    const { error: assignmentError } = await admin
      .from("teacher_assignments")
      .insert({
        teacher_id: created.user.id,
        class_id: teacherClassId,
        appointment_role: teacherAppointmentRole,
        status: "pending",
      });
    if (assignmentError) {
      console.error("Could not create the teacher's pending appointment.", assignmentError);
      await cleanUpSignup(admin, created.user.id, uploadedPaths);
      return {
        error:
          "Your teacher request could not be submitted. Please choose an active class and try again.",
      };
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
