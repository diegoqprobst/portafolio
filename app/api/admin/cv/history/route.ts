import { NextResponse } from "next/server";
import { selectRows } from "@/lib/db";
import { requireAdmin } from "@/lib/require-admin";
import { dbError } from "@/lib/api-errors";

export async function GET() {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  const { data, error } = await selectRows("cv_generated");
  if (error) return dbError("cv_generated.list", error);
  return NextResponse.json(
    (data ?? []).map(({ id, created_at, job_title, company, pdf_url, notes }) => ({
      id, created_at, job_title, company, pdf_url, notes,
    }))
  );
}
