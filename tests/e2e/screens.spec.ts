import { expect, test } from "@playwright/test";
import { freshLesson, joinAsStudent, loginTeacherUi, setGoalAndPlan, teacherApi } from "./helpers";

const SIZES = [
  { name: "smartphone-klein", width: 320, height: 640 },
  { name: "smartphone", width: 390, height: 844 },
  { name: "tablet", width: 820, height: 1180 },
  { name: "laptop", width: 1366, height: 768 },
  { name: "beamer", width: 1920, height: 1080 },
];

const PUBLIC = ["/", "/strategien", "/strategien/active-recall", "/kompass", "/training", "/training/wenn-dann-plan", "/datenschutz", "/info", "/beitreten"];

for (const s of SIZES) {
  test(`Bildschirmgröße ${s.name} (${s.width}×${s.height}): kein horizontales Scrollen, keine Konsolenfehler`, async ({ browser }) => {
    const t = await teacherApi();
    const code = await freshLesson(t);
    const ctx = await browser.newContext({ viewport: { width: s.width, height: s.height }, hasTouch: s.width < 900 });
    const page = await ctx.newPage();
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    const check = async (path: string) => {
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, `${path} bei ${s.width}px`).toBeLessThanOrEqual(0);
    };
    for (const p of PUBLIC) {
      await page.goto(p);
      await check(p);
    }
    await joinAsStudent(page, t.publicId, code);
    await check("/lernen");
    await setGoalAndPlan(page);
    for (const p of ["/lernen/arbeiten", "/lernen/hilfe", "/lernen/reflexion", "/lernen/strategien"]) {
      await page.goto(p);
      await check(p);
    }
    await page.close(); // Schülerseite schließen, bevor die Cookies gelöscht werden
    await ctx.clearCookies();
    const teacher = await ctx.newPage();
    teacher.on("pageerror", (e) => errors.push(e.message));
    teacher.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await loginTeacherUi(teacher);
    await teacher.goto(`/lehrkraft/raeume/${t.roomId}`);
    const overflowT = await teacher.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflowT, `Dashboard bei ${s.width}px`).toBeLessThanOrEqual(0);
    await expect(teacher.getByText("Beitrittscode", { exact: true })).toBeVisible();
    expect(errors).toEqual([]);
  });
}
