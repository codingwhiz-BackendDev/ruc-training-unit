"use client";

import { type ReactNode, useMemo, useState } from "react";
import { DirectoryDialog } from "@/components/portal/admin/directory-dialog";
import {
  ClassEditForm,
  StudentEditForm,
  TeacherEditForm,
} from "@/components/portal/admin/directory-forms";
import {
  ClassDirectory,
  type ClassEntry,
  StudentDirectory,
  type StudentEntry,
  TeacherDirectory,
  type TeacherEntry,
} from "@/components/portal/admin/directory-tables";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PROGRAMME_LABELS } from "@/lib/portal/constants";
import type { ClassRow, Enrollment, Profile } from "@/lib/portal/types";

type DirectoryTab = "classes" | "teachers" | "students";

type Selection = { tab: DirectoryTab; id: string };

type DialogContent = { title: string; description: string; body: ReactNode };

const TABS: DirectoryTab[] = ["classes", "teachers", "students"];

const TAB_LABELS: Record<DirectoryTab, string> = {
  classes: "Classes",
  teachers: "Teachers",
  students: "Students",
};

type AdminDirectoryProps = {
  profiles: Profile[];
  classes: ClassRow[];
  enrollments: Enrollment[];
  allocatedByClass: Record<string, number>;
};

export function AdminDirectory({
  profiles,
  classes,
  enrollments,
  allocatedByClass,
}: AdminDirectoryProps) {
  const [tab, setTab] = useState<DirectoryTab>("classes");
  const [query, setQuery] = useState("");
  const [selection, setSelection] = useState<Selection | null>(null);
  const needle = query.trim().toLowerCase();

  const classEntries = useMemo<ClassEntry[]>(() => {
    const nameById = new Map(
      profiles.map((profile) => [profile.id, profile.full_name]),
    );
    return classes.map((classRow) => ({
      classRow,
      programmeLabel: PROGRAMME_LABELS[classRow.programme_id],
      headName: classRow.head_teacher_id
        ? (nameById.get(classRow.head_teacher_id) ?? null)
        : null,
      assistantName: classRow.assistant_teacher_id
        ? (nameById.get(classRow.assistant_teacher_id) ?? null)
        : null,
      allocated: allocatedByClass[classRow.id] ?? 0,
    }));
  }, [classes, profiles, allocatedByClass]);

  const teacherEntries = useMemo<TeacherEntry[]>(
    () =>
      profiles
        .filter((profile) => profile.role === "teacher")
        .map((teacher): TeacherEntry => {
          const classRow =
            classes.find(
              (candidate) =>
                candidate.head_teacher_id === teacher.id ||
                candidate.assistant_teacher_id === teacher.id,
            ) ?? null;
          const role =
            classRow === null
              ? null
              : classRow.head_teacher_id === teacher.id
                ? "head"
                : "assistant";
          return { teacher, classRow, role };
        }),
    [classes, profiles],
  );

  const studentEntries = useMemo<StudentEntry[]>(
    () =>
      profiles
        .filter((profile) => profile.role === "student")
        .map((student): StudentEntry => {
          const enrollment =
            enrollments.find((row) => row.student_id === student.id) ?? null;
          const classRow = enrollment?.class_id
            ? (classes.find((candidate) => candidate.id === enrollment.class_id) ??
              null)
            : null;
          return { student, enrollment, classRow };
        }),
    [classes, enrollments, profiles],
  );

  const matches = (fields: (string | null | undefined)[]) =>
    needle === "" ||
    fields.some((field) => field?.toLowerCase().includes(needle));

  const visibleClasses = classEntries.filter((entry) =>
    matches([
      entry.classRow.name,
      entry.classRow.venue,
      entry.programmeLabel,
      entry.headName,
      entry.assistantName,
    ]),
  );
  const visibleTeachers = teacherEntries.filter((entry) =>
    matches([entry.teacher.full_name, entry.teacher.email, entry.classRow?.name]),
  );
  const visibleStudents = studentEntries.filter((entry) =>
    matches([
      entry.student.full_name,
      entry.student.email,
      entry.classRow?.name,
      entry.enrollment
        ? PROGRAMME_LABELS[entry.enrollment.programme_id]
        : null,
    ]),
  );

  const counts: Record<DirectoryTab, number> = {
    classes: classes.length,
    teachers: teacherEntries.length,
    students: studentEntries.length,
  };

  const activeClasses = classes.filter((classRow) => classRow.is_active);

  const selectedClass =
    selection?.tab === "classes"
      ? classEntries.find((entry) => entry.classRow.id === selection.id)
      : undefined;
  const selectedTeacher =
    selection?.tab === "teachers"
      ? teacherEntries.find((entry) => entry.teacher.id === selection.id)
      : undefined;
  const selectedStudent =
    selection?.tab === "students"
      ? studentEntries.find((entry) => entry.student.id === selection.id)
      : undefined;

  const dialogContent: DialogContent | null = selectedClass
    ? {
        title: selectedClass.classRow.name,
        description: `${selectedClass.programmeLabel} · ${selectedClass.classRow.venue}`,
        body: (
          <ClassEditForm
            key={selectedClass.classRow.id}
            classRow={selectedClass.classRow}
            allocated={selectedClass.allocated}
          />
        ),
      }
    : selectedTeacher
      ? {
          title: selectedTeacher.teacher.full_name,
          description: selectedTeacher.teacher.email ?? "No email",
          body: (
            <TeacherEditForm
              key={selectedTeacher.teacher.id}
              teacher={selectedTeacher.teacher}
              currentClass={selectedTeacher.classRow}
              currentRole={selectedTeacher.role}
              activeClasses={activeClasses}
            />
          ),
        }
      : selectedStudent
        ? {
            title: selectedStudent.student.full_name,
            description: selectedStudent.student.email ?? "No email",
            body: (
              <StudentEditForm
                key={selectedStudent.student.id}
                enrollment={selectedStudent.enrollment}
                currentClass={selectedStudent.classRow}
                programmeClasses={
                  selectedStudent.enrollment
                    ? activeClasses.filter(
                        (classRow) =>
                          classRow.programme_id ===
                          selectedStudent.enrollment?.programme_id,
                      )
                    : []
                }
              />
            ),
          }
        : null;

  return (
    <section
      id="directory"
      aria-labelledby="directory-heading"
      className="scroll-mt-8 space-y-6"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h2 id="directory-heading" className="text-2xl font-semibold">
            Directory
          </h2>
          <p className="text-sm text-muted-foreground">
            Every class, teacher and student in one place. Choose Edit on any
            row to change it.
          </p>
        </div>
        <div className="w-full sm:w-80">
          <Label htmlFor="directory-search" className="sr-only">
            Search directory
          </Label>
          <Input
            id="directory-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search name, email, class or venue"
          />
        </div>
      </div>

      <div
        role="group"
        aria-label="Directory sections"
        className="flex gap-1 border-b border-border"
      >
        {TABS.map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={tab === id}
            onClick={() => setTab(id)}
            className={`-mb-px border-b-2 px-4 py-2 text-sm transition-colors ${
              tab === id
                ? "border-primary font-medium text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {TAB_LABELS[id]}
            <span className="ml-2 tabular-nums text-muted-foreground">
              {counts[id]}
            </span>
          </button>
        ))}
      </div>

      {tab === "classes" && (
        <ClassDirectory
          entries={visibleClasses}
          onSelect={(id) => setSelection({ tab: "classes", id })}
        />
      )}
      {tab === "teachers" && (
        <TeacherDirectory
          entries={visibleTeachers}
          onSelect={(id) => setSelection({ tab: "teachers", id })}
        />
      )}
      {tab === "students" && (
        <StudentDirectory
          entries={visibleStudents}
          onSelect={(id) => setSelection({ tab: "students", id })}
        />
      )}

      <DirectoryDialog
        open={dialogContent !== null}
        title={dialogContent?.title ?? ""}
        description={dialogContent?.description ?? ""}
        onClose={() => setSelection(null)}
      >
        {dialogContent?.body}
      </DirectoryDialog>
    </section>
  );
}
