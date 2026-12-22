export const PROGRAMME_IDS = ["believers", "baptismal", "workers"] as const;
export type ProgrammeId = (typeof PROGRAMME_IDS)[number];

export const PROGRAMME_LABELS: Record<ProgrammeId, string> = {
  believers: "Believers Class",
  baptismal: "Baptismal Class",
  workers: "Workers in Training",
};

export const PROGRAMME_PREREQUISITES: Record<ProgrammeId, string> = {
  believers: "Must be saved",
  baptismal: "Complete Believers Class",
  workers: "Complete both Believers and Baptismal Classes",
};

/** All Training Department classes meet at the same Sunday start time. */
export const CLASS_START_TIME = "06:45";

export const ACADEMIC_LEVELS = [
  "100",
  "200",
  "300",
  "400",
  "500",
  "600",
] as const;
export type AcademicLevel = (typeof ACADEMIC_LEVELS)[number];

export const GENDERS = ["male", "female", "other"] as const;
export type Gender = (typeof GENDERS)[number];

export const ROLES = ["student", "teacher", "admin"] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_HOME: Record<Role, string> = {
  student: "/student",
  teacher: "/teacher",
  admin: "/admin",
};

export const ATTENDANCE_STATUSES = ["present", "late", "absent"] as const;
export type AttendanceStatus = (typeof ATTENDANCE_STATUSES)[number];

export const ANNOUNCEMENT_AUDIENCES = ["all", "student", "teacher"] as const;
export type AnnouncementAudience = (typeof ANNOUNCEMENT_AUDIENCES)[number];

export function isOneOf<T extends string>(
  options: readonly T[],
  value: string,
): value is T {
  return (options as readonly string[]).includes(value);
}
