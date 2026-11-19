"use client";

import { EmailAuthForm } from "@/components/EmailAuthForm";

export function TeacherLoginForm() {
  return (
    <EmailAuthForm
      eyebrow="Instructor Access"
      title="Teacher Dashboard Login"
      description="Sign in with your teacher email (mikeperac@gmail.com) to inspect student entries, assign IELTS bands, and export progress."
      alternateLinkHref="/"
      alternateLinkLabel="← Back to Student Login"
      defaultEmail="mikeperac@gmail.com"
    />
  );
}
