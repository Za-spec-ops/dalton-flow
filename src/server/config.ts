/** Laufzeitkonfiguration aus Umgebungsvariablen (siehe .env.example). Wird bei jedem Aufruf gelesen (testbar). */
const num = (v: string | undefined, d: number, min: number, max: number) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : d;
};

export function config() {
  const prod = process.env.NODE_ENV === "production";
  return {
    lessonMinutes: num(process.env.LESSON_MINUTES, 55, 1, 180),
    graceMinutes: num(process.env.LESSON_GRACE_MINUTES, 10, 0, 60),
    joinCodeRotationMinutes: num(process.env.JOIN_CODE_ROTATION_MINUTES, 5, 1, 60),
    teacherIdleMinutes: num(process.env.TEACHER_SESSION_IDLE_MINUTES, 120, 5, 24 * 60),
    teacherAbsoluteHours: 12,
    cookieSecure: process.env.COOKIE_SECURE ? process.env.COOKIE_SECURE !== "false" : prod,
    trustProxy: process.env.TRUST_PROXY === "true",
    // RENDER_EXTERNAL_URL wird von Render automatisch gesetzt (https://<dienst>.onrender.com)
    publicBaseUrl: (process.env.PUBLIC_BASE_URL || process.env.RENDER_EXTERNAL_URL || "http://localhost:3000").replace(/\/+$/, ""),
    maxParticipants: 80,
  };
}
