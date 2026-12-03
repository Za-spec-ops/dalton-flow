/**
 * Setzt die Anwendung vollständig zurück: löscht Lehrkraftkonten, Räume und Sicherheitsprotokoll.
 * (Schülerdaten liegen ohnehin nur im Arbeitsspeicher und verschwinden mit jedem Neustart.)
 *
 *   npm run data:reset -- --yes
 */
import fs from "node:fs";
import path from "node:path";
import { dataDir } from "../src/server/persistent-store.ts";

if (!process.argv.includes("--yes")) {
  console.error("Achtung: Löscht ALLE Lehrkraftkonten und Räume. Zum Bestätigen: npm run data:reset -- --yes");
  process.exit(1);
}
for (const f of ["app-data.json", "security-log.json"]) {
  const p = path.join(dataDir(), f);
  if (fs.existsSync(p)) {
    fs.rmSync(p);
    console.log(`✔ gelöscht: ${p}`);
  }
}
console.log("Fertig. Server neu starten, damit auch laufende Sitzungen enden.");
