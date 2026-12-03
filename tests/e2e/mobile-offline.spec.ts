import { devices, expect, test } from "@playwright/test";
import { freshLesson, joinAsStudent, newStudentPage, setGoalAndPlan, teacherApi } from "./helpers";

test("[T18] Kompassnavigation auf dem Smartphone", async ({ browser }) => {
  const t = await teacherApi();
  const code = await freshLesson(t);
  const page = await newStudentPage(browser, devices["Pixel 7"]);
  await joinAsStudent(page, t.publicId, code);
  const nav = page.getByRole("navigation", { name: "Dalton-Kompass" });
  for (const [label, path] of [
    ["Planen und handeln", "/lernen/planen"],
    ["Lernen steuern", "/lernen/arbeiten"],
    ["Reflektieren", "/lernen/reflexion"],
    ["Ziel setzen", "/lernen/ziel"],
  ] as const) {
    await nav.getByRole("link", { name: new RegExp(`^${label}`) }).tap();
    await page.waitForURL(`**${path}`);
  }
  // Kompass-Grafik auf der Übersicht: Segmente sind antippbar
  await page.goto("/lernen");
  await page.locator('svg a[href="/lernen/planen"]').first().tap();
  await page.waitForURL("**/lernen/planen");
  // keine horizontale Scrollleiste
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test("[T19] App bleibt bei Verbindungsabbruch stabil und synchronisiert danach", async ({ browser }) => {
  const t = await teacherApi();
  const code = await freshLesson(t);
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await joinAsStudent(page, t.publicId, code);
  await setGoalAndPlan(page);

  await ctx.setOffline(true);
  await page.evaluate(() => window.dispatchEvent(new Event("offline")));
  await page.locator('button:has-text("Erledigt")').first().click();
  await expect(page.getByText(/Keine Verbindung/)).toBeVisible({ timeout: 10_000 });
  // optimistisch abgehakt, Seite bleibt bedienbar
  await expect(page.getByTestId("codename")).toBeVisible();

  await ctx.setOffline(false);
  await page.evaluate(() => window.dispatchEvent(new Event("online")));
  await expect(page.getByText(/Keine Verbindung/)).toBeHidden({ timeout: 15_000 });
  await expect.poll(async () => (await t.snapshot()).lesson.participants[0]?.stepsDone, { timeout: 15_000 }).toBe(1);
  expect(errors).toEqual([]);
});
