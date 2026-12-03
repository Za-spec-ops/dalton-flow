# DALTON FLOW – Testkonzept

## Ziele
1. Die 20 geforderten Eigenschaften (Abschnitt 17 der Anforderungen) automatisiert nachweisen.
2. Datenschutzregeln (Datenminimierung, Löschung) **als Tests** festschreiben, damit spätere Änderungen sie nicht unbemerkt brechen.
3. Darstellung auf unterschiedlichen Bildschirmgrößen prüfen.

## Testebenen

| Ebene | Werkzeug | Ort | Was | Laufzeit |
|---|---|---|---|---|
| Typprüfung | TypeScript (`npm run lint`) | gesamtes Projekt | Typfehler, ungültige Props | ~10 s |
| Unit/Integration | Vitest (`npm test`) | `tests/unit/` | reine Logik (Phasen, Zielcheck, Inhalte), Stundenlogik inkl. Löschung, Rechte, Passwörter, Validierung | ~3 s |
| End-to-End | Playwright (`npm run test:e2e`) | `tests/e2e/` | echte Browser gegen echten Server: Abläufe, Echtzeit, Zugriffsschutz, Offline, Mobilgeräte, 5 Bildschirmgrößen | ~1 min |
| Manuell | Checkliste unten | – | Druck, Beamer, Barrierefreiheit, echte Geräte | – |

Die E2E-Tests starten einen eigenen Server auf Port 3200 mit frischem Datenverzeichnis `.e2e-data` (Demo-Konten mit
Testpasswort), unabhängig vom Entwicklungsserver. `E2E_PROD=1 npm run test:e2e` prüft gegen den Produktions-Build
(vorher `npm run build`).

## Abdeckung der 20 Anforderungen

Die Testnamen tragen Kennungen `[T01]` … `[T20]`, damit die Zuordnung prüfbar ist (`grep -rn "\[T07\]" tests`).

| Nr. | Anforderung | Unit (tests/unit) | E2E (tests/e2e) |
|---|---|---|---|
| T01 | Teilnahme ohne persönliche Daten | `lessons.test.ts` (keine Namensfelder im Datensatz), `misc.test.ts` (Beitritts-Schema) | `student-flow.spec.ts` (nur ein Eingabefeld, kein E-Mail/Passwort) |
| T02 | Zufälliger Sitzungscode je Zugang | `lessons.test.ts` (Token/ID zufällig, nur Hash gespeichert) | `student-flow.spec.ts` |
| T03 | Codes eindeutig innerhalb einer Sitzung | `lessons.test.ts` (80 Teilnehmende), `misc.test.ts` (2000 Codenamen) | – |
| T04 | Neue Sitzung erzeugt neue Codes | `lessons.test.ts` (Reset) | `lifecycle.spec.ts` |
| T05 | Lernziele festlegen | `lessons.test.ts` (Bereinigung, Längenbegrenzung) | `student-flow.spec.ts` (inkl. Zielcheck) |
| T06 | Arbeitsschritte abhaken | `lessons.test.ts` | `student-flow.spec.ts` |
| T07 | Unterstützungsanfrage im Dashboard | `lessons.test.ts` (drei Zustände) | `realtime.spec.ts` |
| T08 | Echtzeit-Übertragung | `lessons.test.ts` (Ereignisse je Empfänger) | `realtime.spec.ts` (Dashboard und Schülergerät ohne Neuladen; Impuls) |
| T09 | Timer bleibt beim Neuladen korrekt | `phases.test.ts` (Phase hängt nur vom Startzeitpunkt ab) | `student-flow.spec.ts` (Restzeit/Phase/Codename nach Reload gleich) |
| T10 | Reflexion abschließen | `lessons.test.ts` (nur Zusammenfassung übertragen) | `student-flow.spec.ts` (Freitext bleibt auf Gerät) |
| T11 | Zurückgesetzte Sitzung ohne alte Daten | `lessons.test.ts` | `lifecycle.spec.ts` (Server und Gerät) |
| T12 | Schüler:innen nicht im Lehrkraft-Dashboard | – | `access.spec.ts` (Seiten → Login, APIs → 401) |
| T13 | Keine fremden Räume verwalten | `auth.test.ts` (Rechtematrix inkl. Administration) | `access.spec.ts` (API 404, UI-Umleitung) |
| T14 | Unberechtigte kommen nicht in Sitzungen | `lessons.test.ts` (falscher/alter Code, Stundenende, Auto-Rotation nach Fehlversuchen) | `access.spec.ts` (UI, API, CSRF, Content-Type) |
| T15 | Keine unnötigen personenbezogenen Daten | `lessons.test.ts` (Lehrkraft-/Schüler-Snapshots ohne Pläne, Tokens, fremde Daten) | `student-flow.spec.ts` |
| T16 | Alle vier Kompasssegmente funktionieren | `phases.test.ts`, `content.test.ts` | `student-flow.spec.ts` (alle Segmente; vorgezogene Reflexion) |
| T17 | Strategien korrekt zugeordnet | `content.test.ts` (Segmente, Kategorien, Quellen, Verweise aus Empfehlungen/Hilfe/Trainings) | – |
| T18 | Kompassnavigation auf Mobilgeräten | – | `mobile-offline.spec.ts` (Pixel 7, Touch, Kompassleiste und Grafik) |
| T19 | Stabil bei Verbindungsabbruch | – | `mobile-offline.spec.ts` (offline abhaken → Hinweis → automatisch nachsynchronisiert, keine JS-Fehler) |
| T20 | Löschkonzept | `lessons.test.ts` (Ablauf + Nachlauf, Beenden, Verlassen, keine Schülerdaten auf Datenträger) | `lifecycle.spec.ts` |

Zusätzlich: Login-Sperre und Enumeration-Schutz, Sitzungsablauf, Passwort-Hashing, Ratenbegrenzung, zod-Validierung,
Sicherheits-Header, Fading des Lerncoachs, Vollständigkeit der Trainings.

## Bildschirmgrößen
`screens.spec.ts` prüft für 320×640, 390×844, 820×1180, 1366×768 und 1920×1080 alle öffentlichen Seiten, den Schülerbereich
(Übersicht, Arbeiten, Hilfe, Reflexion, Strategien) und das Lehrkraft-Dashboard auf
- **kein horizontales Scrollen** und
- **keine Konsolen- oder JavaScript-Fehler**.

## Ergebnis bei Übergabe

| Prüfung | Ergebnis |
|---|---|
| `npm run lint` (TypeScript) | ohne Fehler |
| `npm test` | 61 Tests bestanden |
| `npm run test:e2e` (Entwicklungsserver) | 17 Tests bestanden |
| `E2E_PROD=1 npm run test:e2e` (Produktions-Build) | 17 Tests bestanden |
| `npm run build` | erfolgreich |
| `npm audit` | 0 bekannte Schwachstellen |

## Manuelle Prüfliste (vor dem Einsatz an der Schule)
- [ ] Raumplakat auf A4 drucken; QR-Code mit 3 verschiedenen Smartphones (iOS/Android) scannen.
- [ ] `PUBLIC_BASE_URL` zeigt auf die echte HTTPS-Adresse (sonst führt der QR-Code ins Leere).
- [ ] Lernkarte `/kompass` drucken (A4, Hochformat) – lesbar ohne Farbdrucker?
- [ ] Beamer-Ansicht im Klassenraum: Code aus der letzten Reihe lesbar?
- [ ] Schulgeräte: Ablauf mit dem tatsächlichen Schul-WLAN (Server-Sent Events durch Proxy/Filter?).
- [ ] Bildschirmleser (VoiceOver/TalkBack): Beitritt, Ziel setzen, Hilfe anfordern.
- [ ] Tastaturbedienung im Lehrkraft-Dashboard.
- [ ] Verhalten bei 30 gleichzeitigen Schüler:innen (Lasttest mit echtem Netz).
- [ ] Neustart des Servers während einer Stunde: Schülergeräte zeigen „Stunde beendet“.

## Bekannte Grenzen der Tests
- Kein Lasttest, kein Penetrationstest, kein Test auf echten iOS-/Android-Geräten (nur Chromium-Emulation).
- Der automatische Phasenwechsel nach 45 Minuten wird über die reine Phasenfunktion (Unit) und über die vorgezogene
  Reflexion (E2E) getestet, nicht durch 45 Minuten Echtzeit.
- Druckansichten werden nur manuell geprüft.
