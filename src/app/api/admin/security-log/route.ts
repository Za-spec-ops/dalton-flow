import type { NextRequest } from "next/server";
import { apiError, json, teacherFromRequest } from "@/server/http";
import { readSecurityLog } from "@/server/security-log";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const t = teacherFromRequest(req);
  if (!t) return apiError(401, "Bitte melde dich an.", "unauthenticated");
  if (t.role !== "admin") return apiError(403, "Nur für Administrator:innen.", "forbidden");
  return json({ events: readSecurityLog(300) });
}
