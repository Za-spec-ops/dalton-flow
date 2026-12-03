import type { NextRequest } from "next/server";
import { TEACHER_COOKIE, destroyTeacherSession, getTeacherFromToken } from "@/server/auth";
import { checkMutation, json } from "@/server/http";
import { logSecurityEvent } from "@/server/security-log";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const bad = checkMutation(req);
  if (bad) return bad;
  const token = req.cookies.get(TEACHER_COOKIE)?.value;
  const t = getTeacherFromToken(token);
  destroyTeacherSession(token);
  if (t) logSecurityEvent("logout", t.username);
  const res = json({ ok: true });
  res.cookies.delete(TEACHER_COOKIE);
  return res;
}
