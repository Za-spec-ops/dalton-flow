import { devices, expect, test } from "@playwright/test";
import { freshLesson, joinAsStudent, newStudentPage, setGoalAndPlan, teacherApi } from "./helpers";

test.describe("Schülerablauf", () => {
  test("[T01][T02][T05][T06][T10][T16] kompletter Durchlauf durch alle vier Kompasssegmente", async ({ browser }) => {
    const t = await teacherApi();
    const code = await freshLesson(t);
    const page = await newStudentPage(browser, devices["iPhone 13"]);

    // T01: kein Feld für Namen, E-Mail oder Passwort auf der Beitrittsseite
    await page.goto(`/r/${t.publicId}`);
    await expect(page.locator("input")).toHaveCount(1);
    await expect(page.locator("input[type=email], input[type=password], input[name*=name i]")).toHaveCount(0);

    await joinAsStudent(page, t.publicId, code);
    const codename = await page.getByTestId("codename").innerText();
    expect(codename).toMatch(/-\d{2}$|^Session-/); // T02

    // Segment 1: Ziel setzen (inkl. Zielcheck)
    await page.goto("/lernen/ziel");
    await page.getByText("Eine bestimmte Aufgabe vollständig bearbeiten").click();
    await page.fill("#goal", "Ich lerne Mathe.");
    await expect(page.getByText("Noch unscharf")).toBeVisible();
    await page.fill("#goal", "Ich bearbeite die Aufgaben 3 bis 6 auf S. 84 und vergleiche danach mit den Lösungen.");
    await page.getByRole("button", { name: "Ziel festlegen" }).click();

    // Segment 2: Planen
    await page.waitForURL("**/lernen/planen");
    await page.getByText("Vorschlag übernehmen").first().click();
    await page.getByRole("button", { name: /Plan speichern und loslegen/ }).click();

    // Segment 3: Lernen steuern – Schritt abhaken (T06)
    await page.waitForURL("**/lernen/arbeiten");
    await page.locator('button:has-text("Erledigt")').first().click();
    await expect.poll(async () => (await t.snapshot()).lesson.participants[0]?.stepsDone).toBe(1);

    // Lehrkraft sieht Ziel (T05) unter dem zufälligen Codenamen
    const snap = await t.snapshot();
    expect(snap.lesson.participants[0].codename).toBe(codename);
    expect(snap.lesson.participants[0].goal.text).toContain("Aufgaben 3 bis 6");

    // Segment 4: Reflexion (T10)
    await page.goto("/lernen/reflexion");
    await page.getByText("Teilweise", { exact: true }).first().click();
    await page.getByRole("textbox", { name: /besonders geholfen/ }).fill("PRIVATE-REFLEXION");
    await page.getByText("Nein", { exact: true }).last().click();
    await page.getByRole("button", { name: "Reflexion abschließen" }).click();
    await expect.poll(async () => (await t.snapshot()).lesson.participants[0]?.status).toBe("reflexion-abgeschlossen");
    const after = JSON.stringify(await t.snapshot());
    expect(after).not.toContain("PRIVATE-REFLEXION"); // Freitext bleibt auf dem Gerät
  });

  test("[T09] Timer und Phase bleiben nach dem Neuladen korrekt", async ({ browser }) => {
    const t = await teacherApi();
    const code = await freshLesson(t);
    const page = await newStudentPage(browser);
    await joinAsStudent(page, t.publicId, code);
    const before = await page.getByTestId("remaining").innerText();
    const phaseBefore = await page.getByTestId("phase").innerText();
    expect(before).toMatch(/noch (5[45]|55) Min/);
    await page.reload();
    await expect(page.getByTestId("remaining")).toHaveText(before);
    await expect(page.getByTestId("phase")).toHaveText(phaseBefore);
    // Die Teilnahme bleibt nach dem Neuladen erhalten (gleicher Codename)
    const name = await page.getByTestId("codename").innerText();
    await page.reload();
    await expect(page.getByTestId("codename")).toHaveText(name);
  });

  test("[T16] Lehrkraft zieht die Reflexion vor → Schüler:in wechselt automatisch ins Segment Reflektieren", async ({ browser }) => {
    const t = await teacherApi();
    const code = await freshLesson(t);
    const page = await newStudentPage(browser);
    await joinAsStudent(page, t.publicId, code);
    await setGoalAndPlan(page);
    await t.post({ type: "startReflection" });
    await page.waitForURL("**/lernen/reflexion**", { timeout: 10_000 });
    await expect(page.getByTestId("phase")).toHaveText("Reflektieren");
  });
});
