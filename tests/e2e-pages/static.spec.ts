/**
 * Statische Version (GitHub Pages): läuft ohne Server, alle Daten bleiben im Browser.
 * Voraussetzung: npm run build:pages
 */
import { expect, test, type Page } from "@playwright/test";

/** Zeichnet alle Anfragen auf: Es darf nichts gesendet werden (kein POST, keine fremden Hosts). */
function watchNetwork(page: Page) {
  const bad: string[] = [];
  const errors: string[] = [];
  page.on("request", (r) => {
    const u = new URL(r.url());
    if (!["GET", "HEAD"].includes(r.method()) || u.hostname !== "localhost") bad.push(`${r.method()} ${r.url()}`);
    if (u.pathname.startsWith("/dalton-flow/api") || u.pathname.startsWith("/api")) bad.push(r.url());
  });
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  return { bad, errors };
}

test("Startseite und öffentliche Seiten laden unter /dalton-flow/", async ({ page }) => {
  const net = watchNetwork(page);
  await page.goto("./");
  await expect(page.getByRole("heading", { name: "DALTON FLOW" })).toBeVisible();
  await expect(page.locator("img[alt='Dalton-Gymnasium Alsdorf']")).toHaveJSProperty("complete", true);
  expect(await page.locator("img[alt='Dalton-Gymnasium Alsdorf']").evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  // Keine Links in den (hier nicht vorhandenen) Lehrkraft- oder Beitrittsbereich
  await expect(page.locator("a[href*='lehrkraft'], a[href*='beitreten']")).toHaveCount(0);

  for (const [path, heading] of [
    ["strategien/", /Lernstrategien entdecken/],
    ["training/", /Kurze Übungen/],
    ["kompass/", /Kompass/],
    ["datenschutz/", /Was passiert mit meinen Daten/],
    ["info/", /DALTON FLOW/],
  ] as const) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
  }
  await page.goto("datenschutz/");
  await expect(page.getByText("GitHub Pages", { exact: false }).first()).toBeVisible();

  // Strategie-Detail und Segmentfilter per URL
  await page.goto("strategien/?segment=reflexion");
  await page.locator("main a[href^='/dalton-flow/strategien/']:not([href='/dalton-flow/strategien/'])").first().click();
  await expect(page).toHaveURL(/\/dalton-flow\/strategien\/[a-z-]+\/$/);
  expect(net.bad).toEqual([]);
  expect(net.errors).toEqual([]);
});

test("kompletter Durchlauf einer lokalen Daltonstunde – nichts verlässt das Gerät", async ({ page }) => {
  const net = watchNetwork(page);
  await page.goto("lernen/");
  await expect(page.getByRole("heading", { name: "Daltonstunde starten" })).toBeVisible();
  await expect(page.locator("input[type=email], input[type=password], input[name*=name i]")).toHaveCount(0);
  await page.getByRole("button", { name: "Jetzt starten" }).click();

  await expect(page.getByTestId("phase")).toHaveText("Ziel setzen");
  await expect(page.getByTestId("remaining")).toContainText("noch");

  // Zufälliger Codename: im Kopf und groß auf der Startkarte, neu auslosbar
  const codename = await page.getByTestId("codename").innerText();
  expect(codename).toMatch(/^[A-ZÄÖÜ][a-zäöüß]+-\d{2}$/);
  await expect(page.getByTestId("codename-big")).toHaveText(codename);
  await page.getByRole("button", { name: /Anderen Namen auslosen/ }).click();
  await expect(page.getByTestId("codename")).not.toHaveText(codename);
  const finalName = await page.getByTestId("codename").innerText();
  expect(finalName).toMatch(/^[A-ZÄÖÜ][a-zäöüß]+-\d{2}$/);
  await page.getByText("Unterstützt", { exact: true }).click();
  await page.getByRole("button", { name: /Los geht/ }).click();

  await page.goto("lernen/ziel/");
  await page.getByText("Eine bestimmte Aufgabe vollständig bearbeiten").click();
  await page.fill("#goal", "Ich bearbeite die Aufgaben 3 bis 6 auf S. 84 und vergleiche danach mit den Lösungen.");
  await expect(page.getByText("Meine Lehrkraft darf diese Einschätzung sehen")).toHaveCount(0);
  await page.getByRole("button", { name: "Ziel festlegen" }).click();

  await page.waitForURL(/lernen\/planen/);
  await page.getByText("Vorschlag übernehmen").first().click();
  await page.getByRole("button", { name: /Plan speichern und loslegen/ }).click();
  await page.waitForURL(/lernen\/arbeiten/);
  await page.locator('button:has-text("Erledigt")').first().click();

  // Neu laden: Stunde bleibt auf dem Gerät erhalten
  await page.reload();
  await expect(page.getByTestId("phase")).toHaveText("Ziel setzen");
  await expect(page.getByTestId("codename")).toHaveText(finalName);
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("df.lesson") ?? "null"));
  expect(stored.me.goal.text).toContain("Aufgaben 3 bis 6");
  expect(stored.me.steps.filter((s: { done: boolean }) => s.done)).toHaveLength(1);

  // Hilfe: Hinweis auf Handzeichen statt Anfrage an einen Server
  await page.goto("lernen/hilfe/");
  await page.getByText("Ich komme bei einer Aufgabe nicht weiter.").click();
  await page.getByRole("button", { name: "Ich melde mich jetzt" }).click();
  await expect(page.getByRole("heading", { name: /Melde dich jetzt per Handzeichen/ })).toBeVisible();
  await expect(page.getByText(`als ${finalName}`)).toBeVisible();
  await page.getByRole("button", { name: "Hat sich erledigt" }).click();

  // Reflexion
  await page.goto("lernen/reflexion/");
  await page.getByText("Teilweise", { exact: true }).first().click();
  await page.getByRole("textbox", { name: /besonders geholfen/ }).fill("PRIVATE-REFLEXION");
  await page.getByText("Nein", { exact: true }).last().click();
  await page.getByRole("button", { name: "Reflexion abschließen" }).click();
  await expect(page.getByRole("button", { name: "Reflexion aktualisieren" })).toBeVisible();

  // Stunde beenden → alles gelöscht
  await page.getByRole("button", { name: "Stunde beenden" }).click();
  await page.getByRole("button", { name: "Beenden und Daten löschen" }).click();
  await expect(page.getByRole("heading", { name: /Du hast die Stunde verlassen/ })).toBeVisible();
  await expect(page.getByText("von diesem Gerät gelöscht")).toBeVisible();
  const left = await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith("df.lesson") || k.startsWith("df.draft")));
  expect(left).toEqual([]);
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain(finalName);
  // Nächste Stunde → neuer Codename
  await page.getByRole("button", { name: "Neue Stunde starten" }).click();
  await page.getByRole("button", { name: "Jetzt starten" }).click();
  await expect(page.getByTestId("codename")).toHaveText(/^[A-ZÄÖÜ][a-zäöüß]+-\d{2}$/);

  expect(net.bad).toEqual([]);
  expect(net.errors).toEqual([]);
});

test("Startzeit eingeben: Phase richtet sich nach der echten Stundenzeit, abgelaufene Stunden werden gelöscht", async ({ page }) => {
  await page.goto("lernen/");
  const t = new Date(Date.now() - 20 * 60_000);
  const hhmm = `${String(t.getHours()).padStart(2, "0")}:${String(t.getMinutes()).padStart(2, "0")}`;
  await page.fill("#start", hhmm);
  await page.getByRole("button", { name: "Mit dieser Startzeit beginnen" }).click();
  await expect(page.getByTestId("phase")).toHaveText("Lernen steuern");

  // Stunde, die vor über 65 Minuten begann, wird beim Laden verworfen
  await page.evaluate(() => {
    const l = JSON.parse(localStorage.getItem("df.lesson")!);
    l.startedAt = Date.now() - 70 * 60_000;
    localStorage.setItem("df.lesson", JSON.stringify(l));
  });
  await page.reload();
  await expect(page.getByRole("heading", { name: "Daltonstunde starten" })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("df.lesson"))).toBeNull();
});

test("Stundenuhr für den Beamer zeigt Phase und QR-Code", async ({ page }) => {
  const net = watchNetwork(page);
  await page.goto("stundenuhr/");
  await page.getByRole("button", { name: "Stundenuhr starten" }).click();
  await expect(page.getByText("Jetzt: Ziel setzen")).toBeVisible();
  await expect(page.getByRole("img", { name: /QR-Code für localhost:4174\/dalton-flow\/lernen/ })).toBeVisible();
  await page.reload();
  await expect(page.getByText("Jetzt: Ziel setzen")).toBeVisible();
  expect(net.bad).toEqual([]);
  expect(net.errors).toEqual([]);
});

test("Training funktioniert statisch", async ({ page }) => {
  await page.goto("training/");
  await page.locator("main a[href^='/dalton-flow/training/']:not([href='/dalton-flow/training/'])").first().click();
  await expect(page).toHaveURL(/\/dalton-flow\/training\/[a-z-]+\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});
