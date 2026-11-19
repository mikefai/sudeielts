import { NextResponse } from "next/server";
import { isTeacherAuthenticated } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { isValidBandScore } from "@/lib/grading";

function parsePositiveIntId(raw: string): number | null {
  if (!/^\d+$/.test(raw)) {
    return null;
  }
  const parsed = Number(raw);
  if (!Number.isSafeInteger(parsed) || parsed < 1) {
    return null;
  }
  return parsed;
}

function isRecordNotFoundError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === "P2025"
  );
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isTeacherAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: rawId } = await context.params;
  const id = parsePositiveIntId(rawId);
  if (id === null) {
    return NextResponse.json(
      { error: "Submission id must be a positive integer" },
      { status: 400 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return NextResponse.json(
      { error: "Request body must be a JSON object" },
      { status: 400 }
    );
  }

  const { teacherBand, teacherFeedback } = body as Record<string, unknown>;

  if (
    teacherBand !== undefined &&
    teacherBand !== null &&
    !isValidBandScore(teacherBand)
  ) {
    return NextResponse.json(
      { error: "teacherBand must be null or between 1.0 and 9.0 in 0.5 increments" },
      { status: 400 }
    );
  }

  if (
    teacherFeedback !== undefined &&
    teacherFeedback !== null &&
    typeof teacherFeedback !== "string"
  ) {
    return NextResponse.json(
      { error: "teacherFeedback must be a string or null" },
      { status: 400 }
    );
  }

  const normalizedBand = teacherBand ?? null;
  const trimmedFeedback =
    typeof teacherFeedback === "string" ? teacherFeedback.trim() : "";
  const normalizedFeedback = trimmedFeedback.length > 0 ? trimmedFeedback : null;

  try {
    const submission = await prisma.submission.update({
      where: { id },
      data: {
        teacherBand: normalizedBand,
        teacherFeedback: normalizedFeedback,
        status: "REVIEWED",
        reviewedAt: new Date(),
      },
    });

    return NextResponse.json({ submission });
  } catch (error) {
    if (isRecordNotFoundError(error)) {
      return NextResponse.json(
        { error: "Submission not found" },
        { status: 404 }
      );
    }
    throw error;
  }
}
