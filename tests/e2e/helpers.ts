import { expect, request, type APIRequestContext, type Browser, type Page } from "@playwright/test";

export const BASE = "http://localhost:3200";
export const PASSWORD = "e2e-testpasswort-2026";
const ORIGIN = { Origin: BASE, "Content-Type": "application/json" };

export interface TeacherApi {
  api: APIRequestContext;
  roomId: string;
  publicId: string;
  roomName: string;
  post: (body: object) => Promise<any>;
  snapshot: () => Promise<any>;
}

/** Meldet die Demo-Lehrkraft per API an und gibt Helfer für den ersten Raum zurück. */
export async function teacherApi(username = "demo", roomIndex = 0): Promise<TeacherApi> {
  const api = await request.newContext({ baseURL: BASE });
  const login = await api.post("/api/auth/login", { headers: ORIGIN, data: { username, password: PASSWORD } });
  expect(login.status()).toBe(200);
  const { rooms } = await (await api.get("/api/teacher/rooms")).json();
  const room = rooms[roomIndex];
  const post = async (body: object) => {
    const r = await api.post(`/api/teacher/rooms/${room.id}/lesson`, { headers: ORIGIN, data: body });
    expect(r.status(), await r.text()).toBe(200);
    return r.json();
  };
  return {
    api,
    roomId: room?.id,
    publicId: room?.publicId,
    roomName: room?.name,
    post,
    snapshot: async () => (await api.get(`/api/teacher/rooms/${room.id}/lesson`)).json(),
  };
}

/** Startet eine frische Stunde (Reset) und liefert den Beitrittscode. */
export async function freshLesson(t: TeacherApi): Promise<string> {
  const snap = await t.post({ type: "reset" });
  return snap.lesson.joinCode as string;
}

/** Schüler:in tritt über den Raum-QR-Link bei und wählt eine Unterstützungsstufe. */
export async function joinAsStudent(page: Page, publicId: string, code: string, level = "Angeleitet") {
  await page.goto(`/r/${publicId}`);
  await page.locator("input[inputmode=numeric]").fill(code);
  await page.locator("button[type=submit]").click();
  await page.waitForURL("**/lernen");
  await page.getByText(level, { exact: true }).click();
  await page.getByRole("button", { name: /Los geht/ }).click();
  await expect(page.getByTestId("codename")).toBeVisible();
}

export async function loginTeacherUi(page: Page, username = "demo") {
  await page.goto("/lehrkraft/login");
  await page.fill("#u", username);
  await page.fill("#p", PASSWORD);
  await page.click("button[type=submit]");
  await page.waitForURL("**/lehrkraft");
}

export async function newStudentPage(browser: Browser, device?: object) {
  const ctx = await browser.newContext(device ?? {});
  return ctx.newPage();
}

/** Füllt Ziel und Plan auf dem Standardweg aus. */
export async function setGoalAndPlan(page: Page) {
  await page.goto("/lernen/ziel");
  await page.getByText("Eine bestimmte Aufgabe vollständig bearbeiten").click();
  await page.fill("#goal", "Ich bearbeite die Aufgaben 3 bis 6 auf S. 84 und vergleiche danach mit den Lösungen.");
  await page.fill("#criterion", "Alle Ergebnisse stimmen mit den Lösungen überein");
  await page.getByRole("button", { name: "Ziel festlegen" }).click();
  await page.waitForURL("**/lernen/planen");
  await page.getByText("Vorschlag übernehmen").first().click();
  await page.getByRole("button", { name: /Plan speichern und loslegen/ }).click();
  await page.waitForURL("**/lernen/arbeiten");
}
