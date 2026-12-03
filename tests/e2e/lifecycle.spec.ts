import { expect, test } from "@playwright/test";
import { freshLesson, joinAsStudent, newStudentPage, setGoalAndPlan, teacherApi } from "./helpers";

test("[T04][T11][T20] Zurücksetzen: alte Schülerdaten sind weg, neue Codes, Schüler:in sieht das Ende", async ({ browser }) => {
  const t = await teacherApi();
  const code = await freshLesson(t);
  const page = await newStudentPage(browser);
  await joinAsStudent(page, t.publicId, code);
  await setGoalAndPlan(page);
  const oldName = await page.getByTestId("codename").innerText();
  const before = await t.snapshot();
  expect(before.lesson.participants).toHaveLength(1);

  const fresh = await t.post({ type: "reset" });
  expect(fresh.lesson.id).not.toBe(before.lesson.id);
  expect(fresh.lesson.participants).toHaveLength(0);
  expect(JSON.stringify(fresh)).not.toContain(oldName);
  expect(JSON.stringify(fresh)).not.toContain("Aufgaben 3 bis 6");

  // Gerät der Schüler:in: Teilnahme beendet, lokale Entwürfe gelöscht
  await expect(page.getByText(/Daltonstunde ist beendet|Teilnahme wurde beendet|neu gestartet/)).toBeVisible({ timeout: 10_000 });
  const drafts = await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith("df.draft.") || k.startsWith("df.session.")));
  expect(drafts).toEqual([]);
  const me = await page.request.get("/api/me");
  expect(me.status()).toBe(204);

  // Wiederbeitritt mit neuem Code ergibt eine neue Identität
  await joinAsStudent(page, t.publicId, fresh.lesson.joinCode);
  // (Codename kann zufällig gleich sein, ist aber eine neue Teilnahme)
  const after = await t.snapshot();
  expect(after.lesson.participants).toHaveLength(1);
  expect(after.lesson.participants[0].goal).toBeNull();
});

test("[T20] „Stunde beenden“ löscht sofort; „Stunde verlassen“ löscht die eigenen Daten", async ({ browser }) => {
  const t = await teacherApi();
  const code = await freshLesson(t);
  const a = await newStudentPage(browser);
  const b = await newStudentPage(browser);
  await joinAsStudent(a, t.publicId, code);
  await joinAsStudent(b, t.publicId, code);
  expect((await t.snapshot()).lesson.participants).toHaveLength(2);

  await a.getByRole("button", { name: /Stunde verlassen/ }).click();
  await a.getByRole("button", { name: /verlassen und löschen|Ja, verlassen|Verlassen/ }).last().click();
  await expect.poll(async () => (await t.snapshot()).lesson.participants.length).toBe(1);

  await t.post({ type: "end" });
  expect((await t.snapshot()).lesson).toBeNull();
  await expect(b.getByText(/Daltonstunde ist beendet/)).toBeVisible({ timeout: 10_000 });
});
