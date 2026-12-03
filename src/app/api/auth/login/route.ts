import type { NextRequest } from "next/server";
import { TEACHER_COOKIE, attemptLogin, cookieOptions, createTeacherSession } from "@/server/auth";
import { config } from "@/server/config";
import { apiError, checkMutation, clientKey, json, readBody } from "@/server/http";
import { hit } from "@/server/rate-limit";
import { loginSchema } from "@/server/schemas";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const bad = checkMutation(req);
  if (bad) return bad;
  if (!hit(`login-ip:${clientKey(req)}`, 30, 15 * 60_000))
    return apiError(429, "Zu viele Anmeldeversuche. Bitte später erneut versuchen.", "rate-limited");
  const body = await readBody(req, loginSchema);
  if (!body.ok) return body.res;
  const result = await attemptLogin(body.data.username, body.data.password);
  if (!result.ok) {
    return result.locked
      ? apiError(429, "Zu viele Fehlversuche für dieses Konto. Bitte in 15 Minuten erneut versuchen.", "locked")
      : apiError(401, "Benutzername oder Passwort ist falsch.", "invalid-credentials");
  }
  const token = createTeacherSession(result.teacher.id);
  const res = json({ ok: true, displayName: result.teacher.displayName, role: result.teacher.role });
  res.cookies.set(TEACHER_COOKIE, token, cookieOptions(config().teacherAbsoluteHours * 3600));
  return res;
}
