"use client";

import { PasscodeLoginForm } from "@/components/PasscodeLoginForm";

export function TeacherLoginForm() {
  return (
    <PasscodeLoginForm
      eyebrow="Instructor Access"
      title="Teacher Dashboard Login"
      description="Enter the teacher passcode to inspect student submissions, grade writing and speaking responses, and export progress."
      inputId="teacher-passcode"
      inputLabel="Teacher Passcode"
      endpoint="/api/teacher/login"
      alternateLinkHref="/"
      alternateLinkLabel="← Back to Student Login"
    />
  );
}
