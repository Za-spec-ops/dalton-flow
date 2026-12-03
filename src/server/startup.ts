/** Start-Routine des Servers: Datenordner prüfen, erstes Admin-Konto und ggf. Standardraum anlegen, Aufräumprozess starten. */
import fs from "node:fs";
import { ensureBootstrapAdmin, ensureBootstrapRoom } from "./bootstrap";
import { ensureSweeper } from "./lessons";
import { dataDir } from "./persistent-store";

export async function onServerStart() {
  const dir = dataDir();
  try {
    fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
    fs.accessSync(dir, fs.constants.W_OK);
    console.log(`[dalton-flow] Datenordner: ${dir}`);
  } catch {
    console.error(`[dalton-flow] FEHLER: Datenordner ${dir} ist nicht beschreibbar. DATA_DIR prüfen (bei Render: Festplatte unter /var/data oder DATA_DIR entfernen).`);
  }
  try {
    await ensureBootstrapAdmin();
  } catch (e) {
    // Der Server soll trotzdem starten; der Grund steht im Log.
    console.error("[dalton-flow] Erstes Administrationskonto konnte nicht angelegt werden:", e instanceof Error ? e.message : e);
  }
  try {
    ensureBootstrapRoom();
  } catch (e) {
    console.error("[dalton-flow] Standardraum konnte nicht angelegt werden:", e instanceof Error ? e.message : e);
  }
  ensureSweeper();
}
