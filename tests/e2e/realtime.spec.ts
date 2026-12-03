import { expect, test } from "@playwright/test";
import { freshLesson, joinAsStudent, loginTeacherUi, newStudentPage, setGoalAndPlan, teacherApi } from "./helpers";

test("[T07][T08] Unterstützungsanfrage erscheint in Echtzeit im Dashboard und die Antwort beim Schüler", async ({ browser, page }) => {
  const t = await teacherApi();
  const code = await freshLesson(t);

  await loginTeacherUi(page);
  await page.goto(`/lehrkraft/raeume/${t.roomId}`);
  await expect(page.getByText("Beitrittscode", { exact: true })).toBeVisible();

  const student = await newStudentPage(browser);
  await joinAsStudent(student, t.publicId, code);
  const codename = await student.getByTestId("codename").innerText();

  // Teilnahme erscheint ohne Neuladen
  await expect(page.getByText(codename).first()).toBeVisible();

  await setGoalAndPlan(student);
  await student.getByText("Ich brauche Unterstützung").click();
  await student.getByText("Ich komme bei einer Aufgabe nicht weiter.").click();
  await student.getByRole("button", { name: "Anfrage senden" }).click();
  await expect(student.getByText("Deine Lehrkraft sieht deine Anfrage.")).toBeVisible();

  // Dashboard aktualisiert sich per Server-Sent Events (kein reload)
  await expect(page.getByText("Unterstützung angefragt (1)")).toBeVisible({ timeout: 5_000 });
  await page.getByRole("button", { name: /Ich komme/ }).first().click();
  await expect(student.getByText("Deine Lehrkraft kommt zu dir.")).toBeVisible({ timeout: 5_000 });

  // Impuls an alle
  await t.post({ type: "broadcast", text: "Noch zehn Minuten bis zur Reflexion" });
  await expect(student.getByText("Noch zehn Minuten bis zur Reflexion")).toBeVisible({ timeout: 5_000 });
});
