/**
 * HTTP-Hilfen für Route Handler: einheitliche Antworten, CSRF-Schutz über Origin-Prüfung,
 * Größenbegrenzung und Validierung von JSON-Bodies, anonymisierte Rate-Limit-Schlüssel.
 */
import { NextResponse, type NextRequest } from "next/server";
import type { z } from "zod";
import { config } from "./config";
import { getRoom, type RoomRecord, type TeacherRecord } from "./persistent-store";
import { canAccessRoom, getTeacherFromToken, TEACHER_COOKIE } from "./auth";
import { anonymizeKey } from "./rate-limit";
import { LessonError } from "./lessons";

const NO_STORE = { "Cache-Control": "no-store" };

export function json<T>(data: T, status = 200): NextResponse {
  return NextResponse.json(data, { status, headers: NO_STORE });
}

export function apiError(status: number, error: string, code?: string): NextResponse {
  return NextResponse.json({ error, code }, { status, headers: NO_STORE });
}

export function handleError(e: unknown): NextResponse {
  if (e instanceof LessonError) return apiError(e.status, e.message, e.code);
  console.error("[dalton-flow] Unerwarteter Fehler:", e instanceof Error ? e.message : "unbekannt");
  return apiError(500, "Es ist ein unerwarteter Fehler aufgetreten.");
}

/**
 * CSRF-Schutz: Zustandsändernde Anfragen müssen vom eigenen Origin kommen.
 * Browser senden bei POST/PATCH/DELETE immer einen Origin-Header. Fehlt er (z. B. curl),
 * wird zusätzlich Sec-Fetch-Site geprüft. Außerdem wird JSON erzwungen (keine einfachen Formular-POSTs).
 */
export function checkMutation(req: NextRequest): NextResponse | null {
  const origin = req.headers.get("origin");
  const site = req.headers.get("sec-fetch-site");
  // Hinter Hostern/Proxys (z. B. Render) kann der Host-Header intern abweichen. Erlaubt sind daher:
  // Host, X-Forwarded-Host und der Host der konfigurierten öffentlichen Adresse.
  const allowed = new Set<string>();
  for (const h of [req.headers.get("host"), req.headers.get("x-forwarded-host")?.split(",")[0]?.trim()]) if (h) allowed.add(h);
  try {
    allowed.add(new URL(config().publicBaseUrl).host);
  } catch {
    /* ungültige Konfiguration ignorieren */
  }
  if (origin) {
    let originHost: string | null = null;
    try {
      originHost = new URL(origin).host;
    } catch {
      originHost = null;
    }
    // Sec-Fetch-Site setzt der Browser selbst; Skripte fremder Seiten können ihn nicht fälschen.
    const sameOriginByBrowser = site === "same-origin";
    if (!originHost || (!allowed.has(originHost) && !sameOriginByBrowser))
      return apiError(403, "Ungültige Herkunft der Anfrage.", "csrf");
    if (site && site !== "same-origin" && site !== "none") return apiError(403, "Ungültige Herkunft der Anfrage.", "csrf");
  } else {
    if (site && site !== "same-origin" && site !== "none") return apiError(403, "Ungültige Herkunft der Anfrage.", "csrf");
  }
  if (req.method !== "DELETE") {
    const ct = req.headers.get("content-type") || "";
    if (!ct.toLowerCase().startsWith("application/json")) return apiError(415, "Erwarte JSON.", "content-type");
  }
  return null;
}

const MAX_BODY = 32 * 1024;

export async function readBody<S extends z.ZodTypeAny>(
  req: NextRequest,
  schema: S,
): Promise<{ ok: true; data: z.infer<S> } | { ok: false; res: NextResponse }> {
  const len = Number(req.headers.get("content-length") || 0);
  if (len > MAX_BODY) return { ok: false, res: apiError(413, "Anfrage zu groß.") };
  let raw: string;
  try {
    raw = await req.text();
  } catch {
    return { ok: false, res: apiError(400, "Ungültige Anfrage.") };
  }
  if (raw.length > MAX_BODY) return { ok: false, res: apiError(413, "Anfrage zu groß.") };
  let parsed: unknown;
  try {
    parsed = raw ? JSON.parse(raw) : {};
  } catch {
    return { ok: false, res: apiError(400, "Ungültiges JSON.") };
  }
  const result = schema.safeParse(parsed);
  if (!result.success) {
    const first = result.error.issues[0];
    return { ok: false, res: apiError(422, first?.message && !first.message.startsWith("Invalid") ? first.message : "Eingaben unvollständig oder ungültig.", "validation") };
  }
  return { ok: true, data: result.data };
}

/**
 * Anonymisierter Client-Schlüssel für Rate Limiting. Die IP wird nur gehasht (mit Salz pro Serverstart)
 * im Arbeitsspeicher gehalten und nie protokolliert.
 */
export function clientKey(req: NextRequest): string {
  const xff = req.headers.get("x-forwarded-for") || "";
  const parts = xff.split(",").map((s) => s.trim()).filter(Boolean);
  const ip = (config().trustProxy ? parts[0] : parts[parts.length - 1]) || req.headers.get("x-real-ip") || "unknown";
  return anonymizeKey(ip);
}

export function teacherFromRequest(req: NextRequest): TeacherRecord | null {
  return getTeacherFromToken(req.cookies.get(TEACHER_COOKIE)?.value);
}

/** Lehrkraft authentifizieren und Raumberechtigung prüfen. */
export function requireRoomAccess(
  req: NextRequest,
  roomId: string,
): { ok: true; teacher: TeacherRecord; room: RoomRecord } | { ok: false; res: NextResponse } {
  const teacher = teacherFromRequest(req);
  if (!teacher) return { ok: false, res: apiError(401, "Bitte melde dich an.", "unauthenticated") };
  const room = getRoom(roomId);
  // 404 statt 403, um die Existenz fremder Räume nicht zu verraten
  if (!room || !canAccessRoom(teacher, room)) return { ok: false, res: apiError(404, "Raum nicht gefunden.", "not-found") };
  return { ok: true, teacher, room };
}
