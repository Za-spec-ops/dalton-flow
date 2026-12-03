# DALTON FLOW – Konzept & Architektur

> Schritt 1 des Entwicklungsauftrags: Funktionsübersicht, Nutzerreisen, Kompasskonzept, Architektur,
> Datenfluss, Designkonzept und die bewusst getroffenen Entscheidungen.
> Datenschutzdetails stehen in [`PRIVACY_AND_SECURITY.md`](PRIVACY_AND_SECURITY.md),
> die pädagogische Begründung in [`PEDAGOGICAL_FOUNDATIONS.md`](PEDAGOGICAL_FOUNDATIONS.md).

---

## 1. Funktionsübersicht

| Bereich | Funktionen |
|---|---|
| **Öffentlich** | Startseite, Infoseite, Dalton-Kompass als druckbare Lernkarte (`/kompass`), Lernstrategiebibliothek (`/strategien`), Trainingsmodule (`/training`), Datenschutzhinweise, Beitritt per Raum-Link (`/r/[raum]`) oder manuell (`/beitreten`), Lehrkraft-Login |
| **Schüler:innen** (nur während einer laufenden Stunde, ohne Konto) | Codename, Wahl der Unterstützungsstufe, Kompass-Übersicht, Ziel setzen (Kategorien, freier Text, Zielcheck, Erfolgskriterium, Zeit, Konzentrationseinschätzung), Planen (Arbeitsschritte, Wenn-dann-Pläne, Strategiewahl), Arbeitsmodus (Ziel, Fortschritt, nächster Schritt, Lerncoach, Strategien, freiwillige Impulse, Hilfe anfordern), Reflexion mit wertschätzender Rückmeldung, „Was sieht meine Lehrkraft?“, Stunde verlassen (= Daten löschen) |
| **Lehrkräfte** | Login, Raumübersicht, Räume anlegen/umbenennen/löschen/teilen, QR-Plakat drucken, Stunde starten/beenden/zurücksetzen, Reflexionsphase vorziehen, Live-Dashboard (Kacheln, Kompass-Übersicht, Detailansicht), Hilfeanfragen annehmen/abschließen, Impuls an alle, Kurznachricht an einen Codenamen (ohne Verlauf), Beamer-Ansicht mit Beitrittscode, Passwort ändern |
| **Admin** | Lehrkraftkonten anlegen/sperren/löschen, Passwort zurücksetzen, Sicherheitsprotokoll (ohne Schülerdaten) einsehen |

## 2. Nutzerreisen

### Schüler:in (Smartphone, Tablet oder Schulgerät)

1. Scannt das QR-Plakat im Raum → `/r/K7P4QX2M` (nur öffentliche Raumkennung).
2. Sieht: „Stunde läuft – gib den Code von der Tafel ein“ → tippt den 6-stelligen, alle 5 Minuten wechselnden Beitrittscode.
3. Erhält einen zufälligen Codenamen (z. B. *Fokusstern-84*) und eine kurze Transparenzinfo („Deine Lehrkraft sieht nur …“).
4. Wählt, wie viel Unterstützung sie heute möchte: *angeleitet* · *unterstützt* · *selbstständig*.
5. **Ziel setzen** (0–5 min): Kategorie → konkrete Formulierung mit Live-Zielcheck → Erfolgskriterium → Zeit → Konzentrationseinschätzung.
6. **Planen und handeln** (5–10 min): Schritte als Checkliste, Wenn-dann-Plan, passende Strategie(n).
7. **Lernen steuern** (10–45 min): ruhiger Arbeitsmodus. Ziel und nächster Schritt bleiben sichtbar, Schritte werden abgehakt; bei Bedarf Strategien oder „Ich brauche Unterstützung“.
8. **Reflektieren** (45–55 min): Die App wechselt automatisch. Es folgen 7 Fragen und die Zufriedenheit, danach eine wertschätzende Rückmeldung. Optional kann der Vorsatz auf dem eigenen Gerät gespeichert werden.
9. Stundenende: Die Sitzung wird geschlossen, alle Schülerdaten auf dem Server werden gelöscht und der lokale Entwurf auf dem Gerät verworfen.

Kompass, Strategien und Trainings sind jederzeit frei erreichbar. Die Zeitphasen bieten Orientierung, aber keinen Zwang.

### Lehrkraft

1. Login → Raumübersicht → „Raum anlegen“ → QR-Plakat drucken und aufhängen (einmalig).
2. Zu Stundenbeginn: Raum öffnen → „Daltonstunde starten“. Der Beitrittscode erscheint groß (auch als Beamer-Ansicht).
3. Live-Dashboard: Kacheln je Codename, Phasenzähler am Kompass, Hilfeanfragen oben einsortiert und farblich *plus* textlich markiert.
4. Hilfe: „Ich komme“ (= Unterstützung aufgenommen) → „Erledigt“.
5. Optional: Impuls an alle, Kurznachricht, Reflexion vorziehen.
6. „Stunde beenden“ (mit Bestätigung). Alle Schülerdaten werden sofort gelöscht. Ohne Eingriff endet die Stunde automatisch nach 55 Minuten plus einem kurzen Nachlauf.

## 3. Der Dalton-Kompass als Strukturprinzip

Der Kompass ist zugleich **Navigationsmodell, Zeitmodell und Datenmodell**:

| Segment | Farbe | Route | Zeitfenster | Teilnehmer-Status (Dashboard) |
|---|---|---|---|---|
| 1 Ziel setzen | Blau | `/lernen/ziel` | 0–5 min | „Ziel noch offen“ / „Ziel gesetzt“ |
| 2 Planen und handeln | Grün | `/lernen/planen` | 5–10 min | „Plan steht“ |
| 3 Lernen steuern | Orange | `/lernen/arbeiten` | 10–45 min | „Arbeitet selbstständig“ / „Braucht Unterstützung“ |
| 4 Reflektieren | Violett | `/lernen/reflexion` | 45–55 min | „Reflexion abgeschlossen“ |

- Eine einzige Quelle der Wahrheit (`src/lib/compass.ts`) definiert Segmente, Farben, Leitfragen und Zeitfenster. UI, Timer, Strategiezuordnung und Dashboard leiten sich daraus ab.
- Visualisierung (`CompassDial`): vier Ringsegmente im Uhrzeigersinn mit Pfeilen (zyklisch), außen ein gelber Zeitring als Anlehnung an den Bogen im Schullogo, innen der dunkelblaue Kreis des Logos mit aktueller Phase und Restzeit. Jedes Segment ist ein fokussierbarer Link mit Symbol, Titel und Häkchen bei Erledigung. Die aktive Phase wird durch Farbe, Größe *und* ein Textlabel hervorgehoben (nicht nur über Farbe).
- Kompakte Varianten: `CompassBar` (Kopfzeile während der Stunde) und `CompassMini` (Dashboard-Kachel).

## 4. Technische Architektur

```
Browser (Schüler:in)                Browser (Lehrkraft)
  │  fetch JSON + SSE                   │  fetch JSON + SSE
  ▼                                     ▼
┌──────────────────────────── Next.js 16 (Node.js, ein Prozess) ─────────────────────────────┐
│ App Router: Seiten (React 19, Tailwind 4)                                                  │
│ Route Handler /api/*  ── zod-Validierung ── Origin-Prüfung ── Rate Limit                   │
│        │                                                                                   │
│  src/server/                                                                               │
│   ├─ runtime-store.ts   FLÜCHTIG (RAM): Stunden, Teilnehmende, Lehrkraft-Sessions,         │
│   │                     Rate-Limit-Zähler, EventEmitter für Echtzeit                       │
│   ├─ lessons.ts         Stundenlogik: Start, Beitritt, Codes, Phasen, Ende, Löschung       │
│   ├─ auth.ts            scrypt-Passwörter, Session-Tokens (nur Hash gespeichert)           │
│   └─ persistent-store.ts DAUERHAFT (Datei data/app-data.json): NUR Lehrkräfte + Räume      │
│                          data/security-log.json: Sicherheitsereignisse, 14 Tage, getrennt  │
└────────────────────────────────────────────────────────────────────────────────────────────┘
```

### Architekturentscheidungen (ADR-Kurzform)

| # | Entscheidung | Begründung | Konsequenz |
|---|---|---|---|
| A1 | **Schülerdaten ausschließlich im Arbeitsspeicher** | Datenminimierung & Speicherbegrenzung by design: Was nie auf eine Festplatte/DB geschrieben wird, muss nicht gelöscht, gesichert oder in Backups gesucht werden. | Server-Neustart beendet laufende Stunden. Abgefedert durch lokalen Entwurf im Browser (Ziel/Schritte können nach erneutem Beitritt übernommen werden). |
| A2 | **Persistenz nur für Lehrkräfte & Räume** in einer JSON-Datei hinter einem Repository-Modul statt PostgreSQL | Wenige KB Daten, keine Schülerdaten → eine DB-Infrastruktur wäre unnötige Komplexität und Angriffsfläche. Start mit `npm install && npm run dev`. | Atomisches Schreiben (temp + rename). Für Mehrserverbetrieb ist ein PostgreSQL-Adapter vorgesehen (Schema in `docs/schema.sql`). |
| A3 | **Server-Sent Events** statt WebSockets | Nur Server→Client-Push nötig, Client→Server läuft über normale POST/PATCH. SSE läuft über reguläres HTTPS, braucht keinen Zusatzserver oder Drittanbieter und verbindet sich automatisch neu. | Ein Prozess (kein horizontales Skalieren ohne Pub/Sub). Für eine Schule ausreichend (Lasttest: s. Testkonzept). |
| A4 | **Raum-QR (öffentlich) + rotierender 6-stelliger Beitrittscode** | Der gedruckte QR-Code ist nicht geheim. Nur wer im Raum ist, sieht den aktuellen Code, der alle 5 min wechselt (der vorige bleibt 5 min gültig). | Codes nur im POST-Body, nie in URLs. Rate Limit pro IP **und** pro Raum. |
| A5 | **Teilnehmer-Token** (256 bit, httpOnly-Cookie, nur SHA-256-Hash im RAM), Lebensdauer = Stunde | Kein Konto, kein dauerhafter Identifikator; ein neues Gerät/neue Stunde = neuer Codename. | Cookie verliert mit Stundenende seine Gültigkeit. |
| A6 | **Reflexionsinhalte bleiben auf dem Gerät** | Die Lehrkraft braucht für Unterstützung nur „Reflexion abgeschlossen“ und „wünscht Unterstützung nächste Stunde“. Freitexte der Reflexion verlassen das Gerät nicht. | Rückmeldungen werden clientseitig regelbasiert erzeugt. |
| A7 | **Konzentrationswert nur auf Wunsch sichtbar** | Selbsteinschätzungen sind sensibel. Standard: nicht geteilt. | Die Dashboard-Kachel zeigt ihn nur bei Opt-in. |
| A8 | **Unterstützungsstufe wird von der Schülerin/dem Schüler gewählt**, nicht vom System erschlossen | Fading (angeleitet → selbstständig) ohne Langzeitprofil. | Optional lokal auf dem Gerät gemerkt. |
| A9 | Eigene schlanke UI-Komponenten statt shadcn/ui-CLI | Volle Kontrolle über Barrierefreiheit, keine generierten Fremdabhängigkeiten. Gleiche Prinzipien (Radix-ähnliche Semantik, `<dialog>`). | – |
| A10 | Keine externen Laufzeitressourcen | Schrift (Open Sans) wird selbst gehostet (`@fontsource`), QR-Codes serverseitig erzeugt; keine CDNs, keine Tracker. | CSP `default-src 'self'`. |
| A11 | Keine `proxy`/Middleware für Auth | Prüfungen erfolgen serverseitig in jedem Route Handler und in Layouts (Defense in depth, kein Edge-Runtime-Sonderfall). | – |

### Zeitsteuerung

- Die Stunde speichert `startedAt` (Serverzeit). Jede API-Antwort liefert `serverNow`. Der Client berechnet daraus einen Uhr-Offset, sodass Timer auf allen Geräten synchron laufen und ein Neuladen nichts zurücksetzt.
- Phasen: reine Funktion `getPhase(elapsedMs, reflectionStartedAtMs?)` (getestet).
- Ende: Bei 55 min wechselt die Stunde in den Status `nachlauf` (Reflexion kann abgeschlossen werden). Nach `LESSON_GRACE_MINUTES` (Standard 10) wird automatisch gelöscht. Ein Sweeper läuft alle 15 s, zusätzlich wird bei jedem Zugriff geprüft.

### Echtzeit

`EventEmitter` pro Stunde → SSE-Streams. Lehrkräfte erhalten gedrosselte (250 ms) vollständige Snapshots. Schüler:innen erhalten nur Stundeninfos und ihren eigenen Zustand. Heartbeat alle 20 s. Bei Abbruch verbindet sich der Client mit Backoff neu und lädt den Zustand frisch.

### Offline-/Verbindungsrobustheit (Schüler:in)

Jede Änderung wird sofort in `localStorage` (Entwurf, nur dieses Gerät) und dann per PATCH an den Server geschrieben. Bei Fehlern wird mit Backoff erneut gesendet und ein Hinweis „Offline – wird gespeichert, sobald die Verbindung zurück ist“ angezeigt. Bei Stundenende wird der Entwurf gelöscht.

## 5. Datenfluss (Kurzfassung)

```
QR (Raum-ID) ──► /r/[raum] ──POST /api/join {raum, code}──► RAM: Teilnehmer{codename, tokenHash}
                                     ◄── Set-Cookie df_p (httpOnly)
Schüler:in ──PATCH /api/me {ziel, schritte, …}──► RAM ──SSE──► Lehrkraft-Dashboard
Lehrkraft  ──POST …/ack | broadcast | end ──────► RAM ──SSE──► Schüler:in
Stundenende / Reset / „Verlassen“ ──────────────► RAM-Einträge gelöscht (kein Rest auf Datenträgern)
```

Ausführlich mit Speicherorten und Fristen: `PRIVACY_AND_SECURITY.md`.

## 6. Designkonzept

- **Markenbezug Schullogo:** Dunkelblau `#343B52` (Text, Kompasszentrum, Primärbuttons) und Gold `#F0BC40` (Zeitring, Fokusmarkierungen, Akzente). Ruhiger, fast weißer Hintergrund `#F7F7F4`.
- **Kompassfarben** (Kontrast ≥ 4.5:1 zu Weiß): Blau `#1D5FD1`, Grün `#16803C`, Orange `#C2510F`, Violett `#7442C8`. Zu jeder Farbe gibt es eine helle Tönung für Flächen.
- **Typografie:** Open Sans (wie im Logo), selbst gehostet; großzügige Zeilenhöhe; Überschriften kräftig.
- **Prinzipien:** eine Hauptaktion pro Bildschirm, Touch-Ziele ≥ 44 px, keine Animationen außer sanften Übergängen (und `prefers-reduced-motion` wird respektiert), keine Punkte/Badges/Ranglisten, Sprache klar und auf Augenhöhe („du“, keine Verniedlichung).
- **Arbeitsmodus:** reduziert auf Ziel, nächsten Schritt, Fortschritt und zwei ruhige Aktionen (Strategie / Unterstützung). Alles andere ist eingeklappt.

## 7. Spannungsfelder & wie sie aufgelöst wurden

| Spannung | Auflösung |
|---|---|
| **Anonymität vs. gezielte Hilfe:** Die Lehrkraft muss wissen, *wer* Hilfe braucht. | Codename erscheint groß auf dem Gerät der Schülerin/des Schülers. Die Lehrkraft ruft den Codenamen auf bzw. die Person meldet sich. Die Zuordnung entsteht nur im Kopf, nie im System. Ehrlich dokumentiert: Das ist **Pseudonymität**, keine vollständige Anonymität (Lernziel-Freitexte können identifizierend sein, IP-Adressen fallen technisch an). |
| **Echtzeit-Übersicht vs. „keine Überwachung“** | Das Dashboard zeigt nur, was Schüler:innen aktiv eingeben. Keine Aktivitäts-, Fokus- oder Tippmessung, kein „zuletzt aktiv vor x s“ als Kontrollinstrument (nur „letzte Aktualisierung“ in der Detailansicht, wie gefordert). Schüler:innen sehen jederzeit „Was sieht meine Lehrkraft?“. |
| **Entwicklung der Selbstregulation vs. keine Langzeitprofile** | Fading wird über drei selbst gewählte Unterstützungsstufen umgesetzt, nicht über Tracking. Vorsätze können freiwillig *lokal* gespeichert werden. |
| **Feste 55-Minuten-Struktur vs. Freiheit** | Phasen sind Empfehlungen: Alle Segmente sind jederzeit zugänglich. Nur der Wechsel in die Reflexion wird aktiv angeboten. |
| **Robustheit (nichts verlieren) vs. Speicherbegrenzung** | Lokaler Entwurf auf dem Gerät statt Serverpersistenz; er wird bei Stundenende gelöscht. |
| **Sicherheit vs. Bedienbarkeit (Klasse 5)** | Beitrittscode nur aus Ziffern (Zahlentastatur), 6 Stellen, Rate Limits pro Raum. |

## 8. Projektstruktur

```
src/
  app/                    Seiten & API (App Router)
    (public)              /, /info, /kompass, /datenschutz, /beitreten, /r/[roomId]
    lernen/               Schülerbereich während der Stunde
    strategien/, training/
    lehrkraft/            Lehrkraftbereich (geschützt)
    api/                  Route Handler
  components/             UI- und Kompasskomponenten
  lib/                    geteilte, reine Logik (Kompass, Phasen, Zielcheck, Empfehlungen, Strategien)
  server/                 serverseitige Logik (Store, Auth, Stunden, Sicherheit)
tests/unit, tests/e2e     Vitest / Playwright
scripts/                  CLI: Lehrkraft anlegen, Demo-Daten, Reset
docs/                     Referenz-Datenbankschema (schema.sql), Testkonzept
```
