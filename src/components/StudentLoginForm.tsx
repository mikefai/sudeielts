"use client";

import { PasscodeLoginForm } from "@/components/PasscodeLoginForm";

export function StudentLoginForm() {
  return (
    <PasscodeLoginForm
      eyebrow="Student Access"
      title="IELTS Daily Prep Login"
      description="Enter your student passcode to access today's 10–15 minute IELTS Academic practice and track your 28-day progress."
      inputId="student-passcode"
      inputLabel="Student Passcode"
      endpoint="/api/student/login"
      alternateLinkHref="/teacher"
      alternateLinkLabel="Teacher Portal →"
    />
  );
}
