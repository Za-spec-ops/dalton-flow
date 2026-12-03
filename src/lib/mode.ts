/**
 * Betriebsart der App (zur Build-Zeit festgelegt).
 * - "server" (Standard): Lehrkraft-Dashboard, Räume, Echtzeit – Daten der Stunde im Server-RAM.
 * - "local": statische Version (z. B. GitHub Pages). Kein Server, kein Dashboard;
 *   alle Eingaben bleiben ausschließlich im Browser des Geräts. Hilfe = Handzeichen.
 */
export const LOCAL_MODE = process.env.NEXT_PUBLIC_DALTON_MODE === "local";
