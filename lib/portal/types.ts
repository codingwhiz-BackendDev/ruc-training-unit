import type {
  AcademicLevel,
  AnnouncementAudience,
  AttendanceStatus,
  ProgrammeId,
  Role,
} from "./constants";

export type Profile = {
  id: string;
  full_name: string;
  email: string | null;
  matric_no: string | null;
  gender: string | null;
  department: string | null;
  faculty: string | null;
  academic_level: AcademicLevel | null;
  role: Role;
  created_at: string;
};

export type Programme = {
  id: ProgrammeId;
  name: string;
  description: string;
  sort_order: number;
};

export type ClassRow = {
  id: string;
  programme_id: ProgrammeId;
  name: string;
  description: string | null;
  venue: string;
  start_time: string;
  capacity: number;
  is_active: boolean;
  head_teacher_id: string | null;
  assistant_teacher_id: string | null;
  created_at: string;
};

export type Enrollment = {
  id: string;
  student_id: string;
  programme_id: ProgrammeId;
  prerequisite_certificates: Partial<Record<ProgrammeId, string>>;
  class_id: string | null;
  status: "allocated" | "waitlisted";
  allocated_at: string | null;
  created_at: string;
};

export type TeacherApplication = {
  id: string;
  applicant_id: string;
  motivation: string;
  experience: string | null;
  status: "pending" | "approved" | "rejected" | "suspended";
  review_note: string | null;
  reviewed_at: string | null;
  created_at: string;
};

export type TeacherAssignment = {
  id: string;
  teacher_id: string;
  class_id: string;
  appointment_role: "head" | "assistant";
  status: "pending" | "approved" | "rejected" | "replaced";
  review_note: string | null;
  reviewed_at: string | null;
  created_at: string;
};

export type ExamSetting = {
  id: string;
  title: string;
  is_enabled: boolean;
  max_score: number;
  pass_mark: number;
  updated_at: string;
};

export type ExamScore = {
  id: string;
  exam_id: string;
  student_id: string;
  class_id: string;
  score: number;
  remarks: string | null;
  graded_by: string;
  updated_at: string;
};

export type AttendanceRecord = {
  id: string;
  student_id: string;
  class_id: string;
  session_date: string;
  status: AttendanceStatus;
  marked_by: string;
  correction_note: string | null;
  updated_at: string;
};

export type Announcement = {
  id: string;
  title: string;
  body: string;
  audience: AnnouncementAudience;
  created_at: string;
};

export type NotificationRow = {
  id: string;
  title: string;
  body: string;
  link: string | null;
  read_at: string | null;
  created_at: string;
};
