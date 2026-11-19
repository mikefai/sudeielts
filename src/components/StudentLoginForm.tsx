"use client";

import { EmailAuthForm } from "@/components/EmailAuthForm";

export function StudentLoginForm() {
  return (
    <EmailAuthForm
      eyebrow="Student Access"
      title="IELTS Daily Prep Login"
      description="Sign in or create an account with your email to access your daily 10–15 minute IELTS Academic practice and track your 28-day progress."
      alternateLinkHref="/teacher"
      alternateLinkLabel="Teacher Portal →"
    />
  );
}
