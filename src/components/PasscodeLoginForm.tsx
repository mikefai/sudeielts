"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface PasscodeLoginFormProps {
  eyebrow: string;
  title: string;
  description: string;
  inputId: string;
  inputLabel: string;
  endpoint: string;
  alternateLinkHref: string;
  alternateLinkLabel: string;
}

export function PasscodeLoginForm({
  eyebrow,
  title,
  description,
  inputId,
  inputLabel,
  endpoint,
  alternateLinkHref,
  alternateLinkLabel,
}: PasscodeLoginFormProps) {
  const router = useRouter();
  const [passcode, setPasscode] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ passcode }),
      });

      const data = (await response.json().catch(() => null)) as
        | { error?: string }
        | null;

      if (!response.ok) {
        setErrorMessage(data?.error || "Invalid passcode. Please try again.");
        return;
      }

      router.refresh();
    } catch {
      setErrorMessage("Network error while signing in. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md items-center justify-center">
      <div className="w-full border border-slate-200 border-t-2 border-t-slate-900 bg-white p-8">
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            {eyebrow}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            {title}
          </h1>
          <p className="mt-2 text-sm text-slate-600">{description}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor={inputId}
              className="block text-sm font-medium text-slate-700"
            >
              {inputLabel}
            </label>
            <input
              id={inputId}
              type="password"
              value={passcode}
              onChange={(event) => setPasscode(event.target.value)}
              required
              autoComplete="current-password"
              placeholder="Enter passcode"
              className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          {errorMessage ? (
            <p
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
            >
              {errorMessage}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="mt-6 border-t border-slate-100 pt-4 text-center">
          <Link
            href={alternateLinkHref}
            className="text-sm font-medium text-slate-600 hover:text-indigo-600"
          >
            {alternateLinkLabel}
          </Link>
        </div>
      </div>
    </div>
  );
}
