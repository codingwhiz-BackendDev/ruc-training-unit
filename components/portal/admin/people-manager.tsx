"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import {
  assignTeacherToClassAction,
  moveStudentAction,
} from "@/app/admin/actions";
import { SubmitButton } from "@/components/portal/submit-button";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Label } from "@/components/ui/label";
import { PROGRAMME_LABELS } from "@/lib/portal/constants";
import type { ClassRow, Enrollment, Profile } from "@/lib/portal/types";

type PeopleManagerProps = {
  profiles: Profile[];
  classes: ClassRow[];
  enrollments: Enrollment[];
};

export function PeopleManager({
  profiles,
  classes,
  enrollments,
}: PeopleManagerProps) {
  const teachers = profiles.filter((profile) => profile.role === "teacher");
  const students = profiles.filter((profile) => profile.role === "student");
  const [teacherSearch, setTeacherSearch] = useState("");
  const [studentSearch, setStudentSearch] = useState("");
  const assignedTeacherIds = new Set(
    classes.flatMap((classRow) =>
      [classRow.head_teacher_id, classRow.assistant_teacher_id].filter(Boolean),
    ),
  );
  const classesForProgramme = (programmeId: string) =>
    classes.filter((classRow) => classRow.programme_id === programmeId);
  const teacherQuery = teacherSearch.trim().toLocaleLowerCase();
  const studentQuery = studentSearch.trim().toLocaleLowerCase();
  const filteredTeachers = teachers.filter((teacher) => {
    if (!teacherQuery) return true;
    const currentClass = classes.find(
      (classRow) =>
        classRow.head_teacher_id === teacher.id ||
        classRow.assistant_teacher_id === teacher.id,
    );
    return [teacher.full_name, teacher.email, currentClass?.name]
      .filter(Boolean)
      .join(" ")
      .toLocaleLowerCase()
      .includes(teacherQuery);
  });
  const filteredStudents = students.filter((student) => {
    if (!studentQuery) return true;
    const enrollment = enrollments.find((row) => row.student_id === student.id);
    const currentClass = classes.find(
      (classRow) => classRow.id === enrollment?.class_id,
    );
    return [
      student.full_name,
      student.email,
      student.matric_no,
      student.department,
      student.faculty,
      student.academic_level,
      enrollment?.programme_id
        ? PROGRAMME_LABELS[enrollment.programme_id]
        : null,
      currentClass?.name,
    ]
      .filter(Boolean)
      .join(" ")
      .toLocaleLowerCase()
      .includes(studentQuery);
  });

  return (
    <section
      id="people"
      aria-labelledby="people-heading"
      className="scroll-mt-8 space-y-6"
    >
      <div>
        <p className="text-sm font-medium uppercase tracking-[0.18em] text-primary">
          Operations
        </p>
        <h2 id="people-heading" className="text-2xl font-semibold">
          People & placements
        </h2>
        <p className="text-sm text-muted-foreground">
          See the full roster, place teachers, switch class assignments and move
          students without crossing programme boundaries.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Teacher desk</CardTitle>
          <CardDescription>
            {
              teachers.filter((teacher) => !assignedTeacherIds.has(teacher.id))
                .length
            }{" "}
            teacher(s) currently have no class assignment.
          </CardDescription>
          <div className="space-y-2">
            <label
              htmlFor="admin-teacher-search"
              className="text-sm font-medium"
            >
              Search teachers
            </label>
            <Input
              id="admin-teacher-search"
              type="search"
              placeholder="Name, email or class"
              value={teacherSearch}
              onChange={(event) => setTeacherSearch(event.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {teachers.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No teacher accounts yet.
            </p>
          ) : filteredTeachers.length === 0 ? (
            <p className="text-sm text-muted-foreground" aria-live="polite">
              No teachers match “{teacherSearch}”.
            </p>
          ) : (
            filteredTeachers.map((teacher) => {
              const currentClass = classes.find(
                (classRow) =>
                  classRow.head_teacher_id === teacher.id ||
                  classRow.assistant_teacher_id === teacher.id,
              );
              return (
                <div
                  key={teacher.id}
                  className="grid gap-3 border-t border-border py-4 lg:grid-cols-[1.2fr_1fr_1fr_auto] lg:items-end"
                >
                  <div>
                    <p className="font-medium">{teacher.full_name}</p>
                    <p className="text-xs text-muted-foreground">
                      {teacher.email ?? "No email"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {currentClass
                        ? `${currentClass.name} · ${currentClass.head_teacher_id === teacher.id ? "Head" : "Assistant"}`
                        : "Unassigned"}
                    </p>
                  </div>
                  <form
                    action={assignTeacherToClassAction}
                    className="contents"
                  >
                    <input type="hidden" name="teacher_id" value={teacher.id} />
                    <div className="space-y-1">
                      <Label
                        htmlFor={`${teacher.id}-class`}
                        className="text-xs"
                      >
                        Class
                      </Label>
                      <select
                        id={`${teacher.id}-class`}
                        name="class_id"
                        required
                        className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                      >
                        <option value="">Choose active class</option>
                        {classes
                          .filter((classRow) => classRow.is_active)
                          .map((classRow) => (
                            <option key={classRow.id} value={classRow.id}>
                              {PROGRAMME_LABELS[classRow.programme_id]} ·{" "}
                              {classRow.name}
                            </option>
                          ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor={`${teacher.id}-role`} className="text-xs">
                        Role
                      </Label>
                      <select
                        id={`${teacher.id}-role`}
                        name="appointment_role"
                        defaultValue="head"
                        className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                      >
                        <option value="head">Head Teacher</option>
                        <option value="assistant">Assistant Teacher</option>
                      </select>
                    </div>
                    <SubmitButton size="sm" pendingLabel="Assigning...">
                      Assign / switch
                    </SubmitButton>
                  </form>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Student directory</CardTitle>
          <CardDescription>
            Every student can be placed in a teacher-led class or returned to
            the waiting list.
          </CardDescription>
          <div className="space-y-2">
            <label
              htmlFor="admin-student-search"
              className="text-sm font-medium"
            >
              Search students
            </label>
            <Input
              id="admin-student-search"
              type="search"
              placeholder="Name, email, matric number, programme or class"
              value={studentSearch}
              onChange={(event) => setStudentSearch(event.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {students.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No student accounts yet.
            </p>
          ) : filteredStudents.length === 0 ? (
            <p className="text-sm text-muted-foreground" aria-live="polite">
              No students match “{studentSearch}”.
            </p>
          ) : (
            filteredStudents.map((student) => {
              const enrollment = enrollments.find(
                (row) => row.student_id === student.id,
              );
              if (!enrollment) {
                return (
                  <div
                    key={student.id}
                    className="border-t border-border py-3 text-sm"
                  >
                    <strong>{student.full_name}</strong>
                    <span className="ml-2 text-muted-foreground">
                      No programme enrollment
                    </span>
                  </div>
                );
              }
              const currentClass = classes.find(
                (classRow) => classRow.id === enrollment.class_id,
              );
              return (
                <div
                  key={student.id}
                  className="grid gap-3 border-t border-border py-4 lg:grid-cols-[1.1fr_0.8fr_1fr_auto] lg:items-end"
                >
                  <div>
                    <p className="font-medium">{student.full_name}</p>
                    <p className="text-xs text-muted-foreground">
                      {student.email ?? "No email"} ·{" "}
                      {student.academic_level
                        ? `${student.academic_level} Level`
                        : "Level not set"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {PROGRAMME_LABELS[enrollment.programme_id]} ·{" "}
                      {currentClass?.name ?? "Waiting list"}
                    </p>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {student.department || "Department not set"}
                  </div>
                  <form action={moveStudentAction} className="contents">
                    <input
                      type="hidden"
                      name="enrollment_id"
                      value={enrollment.id}
                    />
                    <div className="space-y-1">
                      <Label
                        htmlFor={`${student.id}-placement`}
                        className="text-xs"
                      >
                        Move within programme
                      </Label>
                      <select
                        id={`${student.id}-placement`}
                        name="class_id"
                        defaultValue={enrollment.class_id ?? ""}
                        className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                      >
                        <option value="">Waiting list</option>
                        {classesForProgramme(enrollment.programme_id)
                          .filter((classRow) => classRow.is_active)
                          .map((classRow) => {
                            const hasTeacher =
                              classRow.head_teacher_id ||
                              classRow.assistant_teacher_id;
                            return (
                              <option
                                key={classRow.id}
                                value={classRow.id}
                                disabled={!hasTeacher}
                              >
                                {classRow.name}
                                {hasTeacher ? "" : " · no teacher"}
                              </option>
                            );
                          })}
                      </select>
                    </div>
                    <SubmitButton size="sm" pendingLabel="Moving...">
                      Save placement
                    </SubmitButton>
                  </form>
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </section>
  );
}
