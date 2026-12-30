import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { generateCv } from "@/lib/ai";
import { insertRow, saveFile, selectRows } from "@/lib/db";
import { renderToBuffer, type DocumentProps } from "@react-pdf/renderer";
import { CvTemplate } from "@/lib/cv-template";
import { requireAdmin } from "@/lib/require-admin";
import { badRequest, dbError } from "@/lib/api-errors";
import { cvGenerateInput } from "@/lib/schemas";
import React from "react";

export async function POST(req: NextRequest) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  let input;
  try {
    input = cvGenerateInput.parse(await req.json());
  } catch (e) {
    if (e instanceof ZodError) return badRequest(e);
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const { job_title, company, job_description, provider } = input;

  // Load cv_base
  const { data: baseData, error: baseError } = await selectRows("cv_base", { id: 1 });
  if (baseError) return dbError("cv_base.get", baseError);
  if (!baseData?.[0]) {
    return NextResponse.json({ error: "cv_base not found — add your base CV in the database" }, { status: 404 });
  }

  // Generate tailored CV JSON with Claude or OpenAI
  const { cvJson, providerUsed } = await generateCv(
    JSON.stringify(baseData[0]),
    job_description,
    provider
  );

  // Render PDF
  const pdfBuffer = await renderToBuffer(
    React.createElement(CvTemplate, { cv: cvJson }) as React.ReactElement<DocumentProps>
  );

  // Store the PDF (served to the admin only)
  const filename = `cv_${Date.now()}.pdf`;
  const pdfFile = new File([new Uint8Array(pdfBuffer)], filename, { type: "application/pdf" });
  const { data: fileId, error: fileError } = await saveFile("cvs", filename, pdfFile);
  if (fileError) return dbError("files.cv", fileError);
  const pdfUrl = `${req.nextUrl.origin}/api/files/${fileId}`;

  // Save history record
  const { data: record } = await insertRow("cv_generated", {
    job_title,
    company,
    job_description,
    selected_json: cvJson,
    pdf_url: pdfUrl,
    provider: providerUsed,
  });

  return NextResponse.json({
    id: record?.[0]?.id,
    pdf_url: pdfUrl,
    cv_json: cvJson,
    provider: providerUsed,
  });
}
