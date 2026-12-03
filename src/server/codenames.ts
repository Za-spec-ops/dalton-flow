/**
 * Zufällige, neutrale Codenamen (z. B. „Fokusstern-84“).
 * Keine Rückschlüsse auf Name, Geschlecht, Klasse oder andere Merkmale.
 * Kombinationsraum: 24 × 24 × 90 = 51.840 → innerhalb einer Stunde praktisch kollisionsfrei,
 * Kollisionen werden dennoch geprüft.
 */
import { randomInt } from "node:crypto";

const PREFIXES = [
  "Fokus", "Lern", "Denk", "Ideen", "Kompass", "Nord", "Blau", "Gold", "Licht", "Wind",
  "Weg", "Plan", "Klar", "Stern", "Morgen", "Wolken", "Funken", "Berg", "Fluss", "Wald",
  "Himmels", "Sonnen", "Mond", "Kiesel",
];
const SUFFIXES = [
  "stern", "punkt", "fuchs", "falke", "welle", "funke", "pfad", "stein", "blatt", "kompass",
  "licht", "wolke", "feder", "anker", "kreis", "segel", "brücke", "quelle", "spur", "kiesel",
  "pfeil", "turm", "insel", "zweig",
];

function cap(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function generateCodename(taken: ReadonlySet<string>): string {
  for (let i = 0; i < 200; i++) {
    const p = PREFIXES[randomInt(PREFIXES.length)];
    let s = SUFFIXES[randomInt(SUFFIXES.length)];
    if (p.toLowerCase() === s || p.toLowerCase().startsWith(s)) continue;
    const name = `${cap(p)}${s}-${randomInt(10, 100)}`;
    if (!taken.has(name)) return name;
  }
  // Fallback: neutraler Sitzungscode
  let code: string;
  do {
    code = `Session-${Array.from({ length: 4 }, () => "ABCDEFGHJKMNPQRSTUVWXYZ23456789"[randomInt(31)]).join("")}`;
  } while (taken.has(code));
  return code;
}
