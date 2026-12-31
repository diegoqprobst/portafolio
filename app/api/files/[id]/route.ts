import { NextRequest, NextResponse } from "next/server";
import { readFile } from "@/lib/db";
import { getAdminSession } from "@/lib/require-admin";
import { dbError } from "@/lib/api-errors";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

// Sirve los archivos subidos desde el panel. Las imágenes son públicas; los CV
// llevan datos personales y exigen sesión. A quien no la tiene se le responde
// 404 para no confirmar que el archivo existe.
export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const notFound = NextResponse.json({ error: "Not found" }, { status: 404 });
  if (!UUID.test(id)) return notFound;

  const { data: file, error } = await readFile(id);
  if (error) return dbError("files.get", error);
  if (!file) return notFound;

  const isPublic = file.bucket === "assets";
  if (!isPublic && !(await getAdminSession())) return notFound;

  return new NextResponse(new Uint8Array(file.bytes), {
    headers: {
      "Content-Type": file.mime,
      "Content-Disposition": "inline",
      "Cache-Control": isPublic ? "public, max-age=31536000, immutable" : "private, no-store",
    },
  });
}
