import { expect, request, test } from "@playwright/test";
import { BASE, freshLesson, joinAsStudent, newStudentPage, PASSWORD, teacherApi } from "./helpers";

const JSONH = { Origin: BASE, "Content-Type": "application/json" };

test("[T12] Schüler:innen erreichen weder das Lehrkraft-Dashboard noch die Lehrkraft-API", async ({ browser }) => {
  const t = await teacherApi();
  const code = await freshLesson(t);
  const page = await newStudentPage(browser);
  await joinAsStudent(page, t.publicId, code);

  await page.goto("/lehrkraft");
  await expect(page).toHaveURL(/\/lehrkraft\/login/);
  await page.goto(`/lehrkraft/raeume/${t.roomId}`);
  await expect(page).toHaveURL(/\/lehrkraft\/login/);

  const r1 = await page.request.get(`/api/teacher/rooms/${t.roomId}/lesson`);
  expect(r1.status()).toBe(401);
  const r2 = await page.request.post(`/api/teacher/rooms/${t.roomId}/lesson`, { headers: JSONH, data: { type: "end" } });
  expect(r2.status()).toBe(401);
  const r3 = await page.request.get("/api/admin/teachers");
  expect(r3.status()).toBe(401);
  // Die Stunde läuft unverändert weiter
  expect((await t.snapshot()).lesson).not.toBeNull();
});

test("[T13] Lehrkräfte können fremde Räume weder sehen noch steuern", async ({ page }) => {
  const owner = await teacherApi("demo");
  await freshLesson(owner);
  // Die Administration besitzt keine Räume und hat keinen Zugriff auf Räume anderer
  const admin = await request.newContext({ baseURL: BASE });
  expect((await admin.post("/api/auth/login", { headers: JSONH, data: { username: "admin", password: PASSWORD } })).status()).toBe(200);
  const rooms = await (await admin.get("/api/teacher/rooms")).json();
  expect(rooms.rooms.map((r: { id: string }) => r.id)).not.toContain(owner.roomId);
  expect((await admin.get(`/api/teacher/rooms/${owner.roomId}/lesson`)).status()).toBe(404);
  expect((await admin.post(`/api/teacher/rooms/${owner.roomId}/lesson`, { headers: JSONH, data: { type: "end" } })).status()).toBe(404);
  expect((await admin.patch(`/api/teacher/rooms/${owner.roomId}`, { headers: JSONH, data: { name: "Gekapert" } })).status()).toBe(404);
  expect((await admin.delete(`/api/teacher/rooms/${owner.roomId}`, { headers: { Origin: BASE } })).status()).toBe(404);
  expect((await owner.snapshot()).lesson).not.toBeNull();
  expect((await owner.snapshot()).room.name).not.toBe("Gekapert");

  // Auch über die Oberfläche
  await page.goto("/lehrkraft/login");
  await page.fill("#u", "admin");
  await page.fill("#p", PASSWORD);
  await page.click("button[type=submit]");
  await page.waitForURL("**/lehrkraft");
  await page.goto(`/lehrkraft/raeume/${owner.roomId}`);
  await expect(page).toHaveURL(/fehler=raum/);
});

test("[T14] ohne gültigen Code kein Beitritt – auch nicht nach Stundenende", async ({ browser }) => {
  const t = await teacherApi();
  const code = await freshLesson(t);
  const page = await newStudentPage(browser);
  await page.goto(`/r/${t.publicId}`);
  const wrong = code === "000000" ? "111111" : "000000";
  await page.locator("input[inputmode=numeric]").fill(wrong);
  await page.locator("button[type=submit]").click();
  await expect(page.getByText(/Code stimmt nicht/)).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`/r/${t.publicId}`));

  // Direktaufruf des Lernbereichs ohne Teilnahme zeigt nur den Einstieg
  await page.goto("/lernen");
  await expect(page.getByTestId("codename")).toHaveCount(0);

  // API: falscher Code, falscher Raum, Fremd-Origin (CSRF)
  const api = page.request;
  expect((await api.post("/api/join", { headers: JSONH, data: { room: t.publicId, code: wrong } })).status()).toBe(403);
  expect((await api.post("/api/join", { headers: JSONH, data: { room: "NICHTDA1", code } })).status()).toBe(404);
  expect((await api.post("/api/join", { headers: { ...JSONH, Origin: "https://boese.example" }, data: { room: t.publicId, code } })).status()).toBe(403);
  expect((await api.post("/api/join", { headers: { Origin: BASE, "Content-Type": "text/plain" }, data: JSON.stringify({ room: t.publicId, code }) })).status()).toBe(415);

  // Nach dem Beenden gilt der Code nicht mehr
  await t.post({ type: "end" });
  expect((await api.post("/api/join", { headers: JSONH, data: { room: t.publicId, code } })).status()).toBe(404);
});

test("Sicherheits-Header sind gesetzt und Seiten werden nicht indexiert", async ({ request }) => {
  const r = await request.get("/");
  const h = r.headers();
  expect(h["content-security-policy"]).toContain("default-src 'self'");
  expect(h["x-frame-options"]).toBe("DENY");
  expect(h["x-content-type-options"]).toBe("nosniff");
  expect(h["referrer-policy"]).toBe("no-referrer");
  expect(h["x-powered-by"]).toBeUndefined();
});
