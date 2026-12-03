import type { NextRequest } from "next/server";
import { TEACHER_COOKIE, destroyAllSessionsFor } from "@/server/auth";
import { apiError, checkMutation, json, readBody, teacherFromRequest } from "@/server/http";
import { checkPasswordPolicy, hashPassword, verifyPassword } from "@/server/passwords";
import { updateTeacher } from "@/server/persistent-store";
import { hit } from "@/server/rate-limit";
import { passwordChangeSchema } from "@/server/schemas";
import { logSecurityEvent } from "@/server/security-log";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const bad = checkMutation(req);
  if (bad) return bad;
  const teacher = teacherFromRequest(req);
  if (!teacher) return apiError(401, "Bitte melde dich an.", "unauthenticated");
  if (!hit(`pw:${teacher.id}`, 5, 15 * 60_000)) return apiError(429, "Zu viele Versuche.");
  const body = await readBody(req, passwordChangeSchema);
  if (!body.ok) return body.res;
  if (!(await verifyPassword(body.data.currentPassword, teacher.passwordHash)))
    return apiError(403, "Das aktuelle Passwort ist falsch.");
  const policy = checkPasswordPolicy(body.data.newPassword, teacher.username);
  if (!policy.ok) return apiError(422, policy.message!);
  updateTeacher(teacher.id, { passwordHash: await hashPassword(body.data.newPassword) });
  // Alle Sitzungen beenden; die Person meldet sich neu an.
  destroyAllSessionsFor(teacher.id);
  logSecurityEvent("password.changed", teacher.username);
  const res = json({ ok: true });
  res.cookies.delete(TEACHER_COOKIE);
  return res;
}
