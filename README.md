# DALTON FLOW

**Mein Lernen. Mein Ziel. Mein Weg.** – eine Web-App für selbstreguliertes Lernen in den 55-minütigen Daltonstunden des
Dalton-Gymnasiums Alsdorf. Herzstück ist der **Dalton-Kompass** mit vier Fragen:

| | Segment | Leitfrage | Zeit |
|---|---|---|---|
| 🔵 | Ziel setzen | Was möchte ich erreichen? | 0–5 min |
| 🟢 | Planen und handeln | Wie gehe ich vor? | 5–10 min |
| 🟠 | Lernen steuern | Was hilft mir, wenn es schwierig wird? | 10–45 min |
| 🟣 | Reflektieren | Was nehme ich für das nächste Mal mit? | 45–55 min |

Schüler:innen nutzen die App **ohne Konto und ohne Namen** (QR-Code im Raum + Stundencode → zufälliger Codename).
Lehrkräfte sehen in Echtzeit, wer Unterstützung braucht. Alle Schülerdaten werden mit dem Ende der Stunde gelöscht.

**Zwei Varianten aus demselben Code:**

| | Serverversion (`npm run build`) | Statische Version (`npm run build:pages`) |
|---|---|---|
| Hosting | Node-Server (Schulserver, Render …) | GitHub Pages oder jeder Webspace |
| Lehrkraft-Dashboard, Räume, QR-Beitritt | ✔ | – |
| Hilfe anfragen | per Klick, Lehrkraft sieht es live | Hinweis „Melde dich per Handzeichen“ |
| Kompass, Phasen-Timer, Ziel, Plan, Reflexion, Strategien, Trainings | ✔ | ✔ |
| Stundenuhr für den Beamer | Beamer-Ansicht im Raum | `/stundenuhr` |
| Wo liegen die Eingaben? | Server-RAM (bis Stundenende) + Gerät | **nur auf dem Gerät** (bis Stundenende + 10 min) |

Für den Einsatz im eigenen Unterricht ohne Dashboard reicht die statische Version – siehe [5.0](#50-ohne-server-statische-version-über-github-pages).

| Dokument | Inhalt |
|---|---|
| [ARCHITECTURE.md](ARCHITECTURE.md) | Konzept, Nutzerreisen, Architektur und Entscheidungen, Designkonzept, Spannungsfelder |
| [PEDAGOGICAL_FOUNDATIONS.md](PEDAGOGICAL_FOUNDATIONS.md) | Pädagogische Begründung, Evidenzstufen, Literatur |
| [PRIVACY_AND_SECURITY.md](PRIVACY_AND_SECURITY.md) | Datenfluss, Daten und Löschfristen, Rollen, Maßnahmen, Risiken, offene Prüfpunkte |
| [docs/TESTKONZEPT.md](docs/TESTKONZEPT.md) | Teststrategie, Zuordnung der 20 Testanforderungen, Ergebnisse |
| [docs/schema.sql](docs/schema.sql) | Referenz-Datenbankschema (PostgreSQL) |
| [.env.example](.env.example) | alle Konfigurationsoptionen |

> ⚠️ **Keine rechtliche Freigabe.** Vor dem Einsatz mit Schüler:innen muss die Schule den Einsatz datenschutzrechtlich prüfen
> (Checkliste in [PRIVACY_AND_SECURITY.md, Abschnitt 9](PRIVACY_AND_SECURITY.md#9-offene-punkte-für-die-datenschutzrechtliche-prüfung-vor-dem-einsatz)).

---

## Inhalt
1. [Voraussetzungen](#1-voraussetzungen)
2. [Schnellstart (Ausprobieren in 3 Minuten)](#2-schnellstart-ausprobieren-in-3-minuten)
3. [Anleitungen für die Übergabe](#3-anleitungen-für-die-übergabe)
4. [Konfiguration](#4-konfiguration)
5. [Betrieb an der Schule (Produktion)](#5-betrieb-an-der-schule-produktion) – inkl. [GitHub Pages](#50-ohne-server-statische-version-über-github-pages), [Render Free](#51-live-dashboard-kostenlos-veröffentlichen-render-free-server-in-frankfurt)
6. [Tests](#6-tests)
7. [Was ist umgesetzt – und was nicht](#7-was-ist-umgesetzt--und-was-nicht)
8. [Projektstruktur](#8-projektstruktur)

---

## 1. Voraussetzungen

- **Node.js ≥ 22.6** (getestet mit 22.23) und npm
- Keine Datenbank, kein Docker, keine externen Dienste nötig
- Für die E2E-Tests: Chromium für Playwright (`npx playwright install chromium`, falls noch nicht vorhanden)

## 2. Schnellstart (Ausprobieren in 3 Minuten)

```bash
npm install
```

Demo-Konten (`admin`, `demo`) und zwei Räume anlegen – das Passwort wählen Sie selbst (mind. 10 Zeichen):

```bash
DALTON_DEMO_PASSWORD="mein-demo-passwort" npm run demo:seed
```

Entwicklungsserver starten:

```bash
npm run dev
```

Dann:
1. <http://localhost:3000/lehrkraft/login> → als `demo` anmelden → „Daltonraum A 104“ → **Daltonstunde starten**.
2. In einem zweiten Browserfenster (privates Fenster oder Smartphone im selben Netz, siehe Hinweis) <http://localhost:3000/beitreten>
   öffnen, Raumcode und den 6-stelligen Beitrittscode aus dem Dashboard eingeben.
3. Ziel setzen, planen, Schritte abhaken, Unterstützung anfordern – das Dashboard aktualisiert sich live.

> **Smartphone im lokalen Netz:** Im Entwicklungsmodus sind Cookies nicht auf HTTPS beschränkt (sofern `COOKIE_SECURE` nicht gesetzt ist); rufen Sie
> `http://<IP-des-Rechners>:3000` auf. Für den Produktionsmodus ohne HTTPS (nur Test!) `COOKIE_SECURE=false` setzen.

## 3. Anleitungen für die Übergabe

### 3.1 Wie starte ich die Anwendung?

**Zum Ausprobieren:** `npm run dev` (siehe Schnellstart).

**Für den Betrieb:**

```bash
npm ci
```

```bash
npm run build
```

```bash
npm start
```

Die App läuft dann auf Port 3000 (anderer Port über `PORT`). Für den Schulbetrieb muss sie hinter einem HTTPS-Reverse-Proxy laufen
(→ [Abschnitt 5](#5-betrieb-an-der-schule-produktion)). Konfiguration über `.env.local` (Vorlage: `.env.example`).

### 3.2 Wie lege ich ein Lehrkraftkonto an?

**Erstes Konto (Administration)** – auf dem Server in der Kommandozeile:

```bash
npm run teacher:create -- --username schulleitung --name "Schuladministration" --admin
```

Das Passwort wird verdeckt abgefragt (mind. 10 Zeichen, nicht der Benutzername). Es steht nirgends im Quellcode.
Für Skripte kann es über die Umgebungsvariable `DALTON_NEW_PASSWORD` übergeben werden.

**Weitere Konten** – als Administration in der App: **Einstellungen → Lehrkraftkonten (Administration)** → Benutzername,
Anzeigename und Startpasswort eingeben → anlegen. Die Lehrkraft ändert ihr Passwort danach unter **Einstellungen → Passwort ändern**.
Dort lassen sich Konten auch sperren, Passwörter zurücksetzen und Konten löschen.

> Hinweis: Wenn `DATA_DIR` vom Standard `./data` abweicht, die Variable auch beim Aufruf der Skripte setzen
> (z. B. `DATA_DIR=/var/lib/dalton-flow npm run teacher:create -- …`).

### 3.3 Wie erstelle ich einen Raum?

**Räume** → Feld **Neuer Raum** → Namen eingeben (z. B. „Daltonraum A 104“) → **Raum anlegen**.
Jeder Raum erhält eine dauerhafte, öffentliche **QR-Kennung** (8 Zeichen, z. B. `HSXR66MU`).
Unter **Weitere berechtigte Lehrkräfte** können Sie Kolleg:innen per Benutzername hinzufügen; sie dürfen dann Stunden in
diesem Raum durchführen, ihn aber nicht verwalten.

### 3.4 Wie generiere ich den ausdruckbaren QR-Code?

**Räume → QR-Plakat** (oder im Raum-Dashboard **QR-Plakat**) → **Drucken**. Das A4-Plakat enthält QR-Code, Kurzanleitung,
die vier Kompassfragen und die Kurz-URL zum Abtippen. Es wird dauerhaft im Raum aufgehängt.

- Der QR-Code enthält nur `PUBLIC_BASE_URL/r/<QR-Kennung>` – **vorher `PUBLIC_BASE_URL` auf die echte HTTPS-Adresse setzen.**
- Allein mit dem Plakat kommt niemand in eine Stunde; dafür ist zusätzlich der wechselnde Stundencode nötig.
- Wurde das Plakat z. B. fotografiert und verbreitet: **Räume → ⟳ (QR-Kennung erneuern)** und neu drucken.

Zusätzlich gibt es die **Lernkarte** unter `/kompass` (druckbar, für Schüler:innen zum Arbeiten ohne App).

### 3.5 Wie starte ich eine Daltonstunde?

1. **Übersicht** oder **Räume → Öffnen** → **Daltonstunde starten**.
2. Den angezeigten 6-stelligen **Beitrittscode** an die Tafel schreiben oder die **Beamer-Ansicht** öffnen
   (zeigt Code, QR-Code und Kompass mit aktueller Phase – keine Schülerdaten).
3. Schüler:innen scannen das Plakat und geben den Code ein. Der Code wechselt alle 5 Minuten; der vorherige bleibt
   5 Minuten gültig. Späte Ankömmlinge nutzen einfach den aktuellen Code.

Der 55-Minuten-Timer startet mit dem Klick. Die App führt durch die Phasen und wechselt bei Minute 45 automatisch zur Reflexion.

### 3.6 Wie verwalte ich die Sitzung?

Im Raum-Dashboard:

| Funktion | Bedienung |
|---|---|
| Überblick | Kompass der Klasse (Anzahl je Segment), Restzeit, Kacheln je Codename mit Ziel, aktuellem Schritt und Fortschritt; Filter nach Status |
| Unterstützung | Warteschlange **Unterstützung angefragt** (älteste zuerst) → **Ich komme** (Schüler:in sieht: „Deine Lehrkraft kommt zu dir“) → **Erledigt** |
| Details | Kachel anklicken → Ziel, Schritte, Hilfeanfrage; Feld **Nachricht** → **Senden** (nur die letzte wird gezeigt, kein Verlauf); **Aus der Stunde entfernen** |
| Impuls an alle | **Impuls** → Vorlage wählen oder eigenen Text (z. B. „Noch 10 Minuten bis zur Reflexion“) |
| Reflexion vorziehen | **Reflexion** → alle Geräte wechseln ins Segment Reflektieren |
| Neuer Code | **Neuer Code** → alter Code sofort ungültig (z. B. wenn er nach außen gelangt ist) |
| Beenden | **Beenden** → alle Schülerdaten werden **sofort** gelöscht |

Ohne „Beenden“ endet die Stunde nach 55 Minuten; die Daten werden nach dem Nachlauf (Standard 10 Minuten, damit die
Reflexion fertig werden kann) automatisch gelöscht. Am Ende zeigt das Dashboard eine **anonyme** Summe zur Zielerreichung.

### 3.7 Wie setze ich die Anwendung zurück?

| Was | Wie | Wirkung |
|---|---|---|
| Eine Stunde neu beginnen | Dashboard → **Zurücksetzen** | Alle Schülerdaten der Stunde gelöscht, neue Stunde mit neuem Code, Timer bei 0 |
| Eine Stunde beenden | Dashboard → **Beenden** | Alle Schülerdaten sofort gelöscht |
| Alle laufenden Stunden | Server neu starten | Schülerdaten liegen nur im Arbeitsspeicher und sind danach weg |
| QR-Plakat ungültig machen | Räume → **QR-Kennung erneuern** | Alte Plakate funktionieren nicht mehr |
| Komplette Anwendung | Server stoppen → `npm run data:reset -- --yes` | Löscht **alle** Lehrkraftkonten, Räume und das Sicherheitsprotokoll; danach neues Admin-Konto anlegen (3.2) |

## 4. Konfiguration

Datei `.env.local` im Projektordner (Vorlage `.env.example`). Keine Secrets im Quellcode oder Repository.

| Variable | Standard | Bedeutung |
|---|---|---|
| `PUBLIC_BASE_URL` | `http://localhost:3000` | Öffentliche Adresse für QR-Codes, z. B. `https://daltonflow.schule.example` |
| `DATA_DIR` | `./data` | Ordner für Konten, Räume und Sicherheitsprotokoll (keine Schülerdaten) |
| `COOKIE_SECURE` | `true` in Produktion | Cookies nur über HTTPS; nur für LAN-Tests ohne TLS auf `false` |
| `TRUST_PROXY` | `false` | `true`, wenn ein Reverse Proxy `X-Forwarded-For`/`-Host` setzt |
| `LESSON_MINUTES` | `55` | Stundenlänge; Phasen werden bei kürzeren Stunden proportional verkürzt |
| `LESSON_GRACE_MINUTES` | `10` | Nachlauf bis zur automatischen Löschung |
| `JOIN_CODE_ROTATION_MINUTES` | `5` | Wechselintervall des Beitrittscodes |
| `TEACHER_SESSION_IDLE_MINUTES` | `120` | Automatische Abmeldung bei Inaktivität (absolut max. 12 h) |
| `SECURITY_LOG_RETENTION_DAYS` | `14` | Aufbewahrung des Sicherheitsprotokolls |
| `ADMIN_USERNAME`, `ADMIN_PASSWORD` | – | Legen beim Start das erste Administrationskonto an, **nur** wenn noch kein Konto existiert (für Hosting ohne Kommandozeile) |
| `PORT` | `3000` | Port von `npm start` (wird von Hostern meist automatisch gesetzt) |
| `DEFAULT_ROOM_NAME`, `ROOM_SEED` | – | Legen beim Start einen Raum für das Konto aus `ADMIN_USERNAME` an, mit festem Raumcode aus `ROOM_SEED` (mind. 16 Zeichen, geheim). Für Hosting ohne Festplatte |

## 5. Betrieb an der Schule (Produktion)

### 5.0 Ohne Server: statische Version über GitHub Pages

Die statische Version läuft komplett im Browser. Es gibt keinen Server, kein Dashboard und keine Übermittlung von
Eingaben – Schüler:innen melden sich bei Fragen per Handzeichen. Ideal für den eigenen Unterricht.

**Bauen und lokal ansehen**

```bash
npm run build:pages
```

```bash
npm run preview:pages
```

Die Vorschau läuft unter http://localhost:4173/dalton-flow/. Das Ergebnis liegt in `dist-pages/`. Für eine eigene Domain
ohne Unterpfad: `PAGES_BASE_PATH="" npm run build:pages`.

**Veröffentlichen (Branch `gh-pages`)**

```bash
npm run build:pages && npx --yes gh-pages@6.3.0 -d dist-pages --dotfiles
```

Einmalig auf GitHub: *Settings → Pages → Build and deployment → Source: „Deploy from a branch“*, Branch `gh-pages`,
Ordner `/ (root)`. Die App ist dann unter `https://<nutzername>.github.io/dalton-flow/` erreichbar.
GitHub Pages ist für **private** Repositories nur mit einem kostenpflichtigen GitHub-Plan verfügbar; sonst muss das
Repository öffentlich sein (es enthält keine Zugangsdaten).

**Im Unterricht**

- Schüler:innen öffnen `…/dalton-flow/lernen/` (QR-Code auf der Stundenuhr) und tippen auf „Jetzt starten“ oder
  geben die Startzeit der Stunde ein – dann stimmen die Kompass-Phasen mit der echten Stunde überein.
- Jede:r bekommt einen zufälligen Codenamen (z. B. „Fokusstern-84“), der oben in der App steht und den die Schüler:innen
  der Lehrkraft nennen. Haben zwei denselben, lost einer mit „Anderen Namen auslosen“ neu. Mit dem Stundenende ist der
  Name gelöscht; in der nächsten Stunde gibt es einen neuen.
- Die Lehrkraft öffnet `…/dalton-flow/stundenuhr/` am Beamer: aktuelle Phase, Leitfrage, Restzeit und QR-Code.
- Alle Eingaben liegen im `localStorage` des Geräts und werden 10 Minuten nach Stundenende oder mit „Stunde beenden“
  gelöscht. Auf geteilten Geräten am Ende der Stunde „Stunde beenden“ tippen.
- Datenschutz: GitHub (USA) erhält beim Laden der Seite technisch bedingt Verbindungsdaten (z. B. IP-Adresse). Das vor
  dem Einsatz mit der bzw. dem schulischen Datenschutzbeauftragten abstimmen – siehe [PRIVACY_AND_SECURITY.md](PRIVACY_AND_SECURITY.md#statische-version-github-pages).

### 5.1 Live-Dashboard kostenlos veröffentlichen (Render Free, Server in Frankfurt)

Das Projekt enthält eine fertige Vorlage (`render.yaml`) für den Hoster [Render](https://render.com) im **kostenlosen Plan**.
Es reicht ein Browser, auch am Handy.

1. Auf <https://render.com> mit **„Sign up with GitHub“** anmelden und Render Zugriff auf das Repository `dalton-flow` geben.
2. Im Render-Dashboard **New → Blueprint** wählen und das Repository `dalton-flow` auswählen.
3. Render fragt nach zwei Werten:
   - `ADMIN_USERNAME`: dein Anmeldename, z. B. `nachname` (nur Kleinbuchstaben, Ziffern, `.` `-` `_`)
   - `ADMIN_PASSWORD`: ein Passwort mit mindestens 10 Zeichen, nicht der Benutzername
4. **Apply** antippen. Der erste Build dauert einige Minuten.
5. Render zeigt die Adresse an, z. B. `https://dalton-flow-xxxx.onrender.com`.
6. Unter `…/lehrkraft/login` anmelden. Der Raum **„Daltonstunde“** ist schon angelegt → öffnen → **Stunde starten**.
   Die **Beamer-Ansicht** zeigt QR-Code und Beitrittscode; das **QR-Plakat** kann man einmal ausdrucken.

Was der kostenlose Plan bedeutet:
- Nach **15 Minuten ohne Zugriff schläft** der Dienst ein. Der erste Aufruf danach dauert bis zu ca. 1 Minute; deshalb die
  Lehrkraftansicht ein paar Minuten vor Stundenbeginn öffnen. Solange sie offen ist, hält sie den Dienst wach.
- Beim Einschlafen bzw. Neustart wird der Speicher geleert. Automatisch wiederhergestellt werden: das Konto aus
  `ADMIN_USERNAME`/`ADMIN_PASSWORD` und der Raum „Daltonstunde“ **mit demselben Raumcode** (aus `ROOM_SEED`), das
  ausgedruckte QR-Plakat bleibt also gültig. Verloren gehen: in der App geänderte Passwörter, weitere Konten, weitere Räume
  und eine gerade laufende Stunde. Das Passwort deshalb nur bei Render ändern (*Environment → ADMIN_PASSWORD*).
- Nach jedem Push auf `main` aktualisiert Render die App automatisch; laufende Stunden enden dabei.
- Dauerhafter Betrieb: in `render.yaml` `plan: starter` (kostenpflichtig) und eine Festplatte ergänzen (siehe Kommentar dort).
- Bei eigener Domain `PUBLIC_BASE_URL` setzen; sonst verwenden die QR-Codes automatisch die Render-Adresse.
- **Datenschutz:** Render ist ein US-Anbieter mit Rechenzentrum in Frankfurt. Vor dem Einsatz mit Schüler:innen mit
  Schulleitung bzw. Datenschutzbeauftragten klären (siehe PRIVACY_AND_SECURITY.md, Abschnitt 9). Ein erster Test mit
  eigenen Geräten ist unkritisch.

### 5.2 Dauerbetrieb auf einem Schulserver

**Empfohlen:** ein Server oder eine VM beim Schulträger bzw. bei einem Anbieter mit Rechenzentrum in der EU
(Auftragsverarbeitungsvertrag!), **ein** Node-Prozess hinter nginx mit TLS.

> Die App hält laufende Stunden im Arbeitsspeicher **eines** Prozesses. Nicht mit mehreren Instanzen oder im
> Cluster-Modus betreiben (siehe Einschränkungen).

Beispiel `systemd`-Dienst (`/etc/systemd/system/dalton-flow.service`):

```ini
[Unit]
Description=DALTON FLOW
After=network.target

[Service]
WorkingDirectory=/opt/dalton-flow
ExecStart=/usr/bin/npm start
Environment=NODE_ENV=production
EnvironmentFile=/opt/dalton-flow/.env.local
User=daltonflow
Restart=on-failure
NoNewPrivileges=true
ProtectSystem=strict
ReadWritePaths=/opt/dalton-flow/data

[Install]
WantedBy=multi-user.target
```

Beispiel nginx (Ausschnitt). Wichtig: **Pufferung für Server-Sent Events aus** und **keine IP-Adressen protokollieren**:

```nginx
server {
  listen 443 ssl http2;
  server_name daltonflow.schule.example;
  ssl_certificate     /etc/letsencrypt/live/daltonflow.schule.example/fullchain.pem;
  ssl_certificate_key /etc/letsencrypt/live/daltonflow.schule.example/privkey.pem;

  access_log off;                      # Datenminimierung: keine IP-Adressen speichern
  client_max_body_size 64k;

  location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $remote_addr;   # ersetzt, nicht anhängen
    proxy_set_header X-Forwarded-Proto https;
    proxy_buffering off;               # für Echtzeit (SSE)
    proxy_read_timeout 1h;
  }
}
server { listen 80; server_name daltonflow.schule.example; return 301 https://$host$request_uri; }
```

Mit diesem Proxy `TRUST_PROXY=true` setzen. Sichern Sie regelmäßig nur den Ordner `data/` (Konten und Räume).
Updates: `git pull && npm ci && npm run build && systemctl restart dalton-flow` (laufende Stunden enden dabei).

## 6. Tests

```bash
npm run lint
```

```bash
npm test
```

```bash
npm run test:e2e
```

- `npm run lint` – TypeScript-Prüfung
- `npm test` – 63 Unit-/Integrationstests (Vitest)
- `npm run test:e2e` – 17 Browser-Tests (Playwright) mit eigenem Server auf Port 3200 und eigenem Datenordner,
  inkl. fünf Bildschirmgrößen von 320 px bis 1920 px. Gegen den Produktions-Build: `npm run build` und dann `E2E_PROD=1 npm run test:e2e`.

Statische Version: `npm run build:pages` und dann `npm run test:pages` – 5 Browser-Tests auf Desktop und Smartphone
(10 Läufe), u. a. vollständiger Durchlauf ohne eine einzige Datenübermittlung, Löschen beim Beenden, Startzeit-Eingabe,
Stundenuhr und Links unter dem Unterpfad `/dalton-flow/`.

Alle 20 geforderten Testfälle sind abgedeckt; die Zuordnung steht in [docs/TESTKONZEPT.md](docs/TESTKONZEPT.md).

## 7. Was ist umgesetzt – und was nicht

### Vollständig umgesetzt und getestet
- QR-Einstieg pro Raum, rotierender 6-stelliger Stundencode, zufällige Codenamen, kein Schülerkonto
- Lehrkraft-Login (scrypt, Sperre nach Fehlversuchen), Rollen Lehrkraft/Administration, geteilte Räume, Kontoverwaltung, Sicherheitsprotokoll
- Dalton-Kompass als zentrale Navigation (Grafik, Kompassleiste, Phasenanzeige), 55-Minuten-Timer mit Serverzeit, automatischer Wechsel zur Reflexion
- Ziel setzen mit 8 Zielarten, Beispielen und regelbasiertem Zielcheck; Konzentrations-Selbsteinschätzung (Teilen nur per Opt-in)
- Planen: Schritte mit Zeitschätzung, Vorlagen, Strategiewahl, Wenn-dann-Pläne
- Arbeitsmodus: ablenkungsarm, nächster Schritt, Fortschritt, optionale Impulse (standardmäßig aus), Lerncoach mit Fading
- Hilfe: 6 Anliegen, passende Selbsthilfe-Strategien, Anfrage mit drei Zuständen
- Reflexion mit 7 Fragen; nur die Zusammenfassung verlässt das Gerät; wertschätzende Rückmeldung; Vorsatz (lokal, opt-in)
- Lehrkraft-Dashboard in Echtzeit (SSE): Klassenkompass, Kacheln, Filter, Hilfewarteschlange, Details, Nachricht ohne Verlauf, Impuls, Reflexion vorziehen, Code erneuern, Beenden, Zurücksetzen, Beamer-Ansicht, QR-Plakat
- Strategiebibliothek: 40 Strategien in 6 Kategorien mit 6 Abschnitten, Evidenzstufe, Quellen, interaktiver Übung; situationsbasierte Empfehlung; Strategie des Tages
- 6 Trainingsmodule, druckbare Lernkarte, kindgerechte Datenschutzseite, Datenschutzübersicht für Lehrkräfte
- Offline-Robustheit (Entwürfe lokal, Warteschlange für Aktionen, automatische Wiederverbindung)
- Responsives Design nach dem Schullogo (Navy/Gold), Tastaturbedienung, Fokusrahmen, `prefers-reduced-motion`, Druckstile

### Nicht produktionsreif bzw. nicht umgesetzt
| Punkt | Stand | Empfehlung |
|---|---|---|
| Rechtliche Prüfung | **nicht erfolgt** | Checkliste in PRIVACY_AND_SECURITY.md, Abschnitt 9 |
| Skalierung | ein Prozess, Zustand im RAM | für eine Schule ausreichend (Ziel: einige hundert gleichzeitige Verbindungen); für mehr: Redis ohne Persistenz + Sticky Sessions |
| Persistenz | JSON-Datei (Konten, Räume) | ausreichend für eine Schule; PostgreSQL-Schema liegt bei (`docs/schema.sql`), Adapter nicht implementiert |
| CSP | `'unsafe-inline'` für Skripte | Nonce-basierte CSP |
| Anmeldung Lehrkräfte | lokale Konten, keine 2FA, kein SSO | Anbindung an Schul-IdP (z. B. LOGINEO NRW via OIDC/SAML) |
| Passwort-Reset | nur durch Administration | E-Mail-Reset bewusst nicht umgesetzt (keine E-Mail-Adressen gespeichert) |
| Barrierefreiheit | semantisches HTML, ARIA, Kontraste ≥ 4,5:1 bei Text, Tastatur | kein formaler BITV-/WCAG-Audit, keine Tests mit Screenreadern |
| Mehrsprachigkeit | nur Deutsch | ggf. Einfache Sprache / weitere Sprachen |
| Echte Geräte | getestet in Chromium (Desktop, iPhone-13- und Pixel-7-Emulation) | Test auf iOS-Safari und Schul-Tablets |
| Pädagogische Wirksamkeit | nicht evaluiert | Pilotphase mit Rückmeldung von Schüler:innen und Lehrkräften |
| Sicherheit | automatisierte Tests, `npm audit` ohne Befund | externer Penetrationstest vor breitem Einsatz |

### Getroffene Annahmen
- Eine Stunde pro Raum zur selben Zeit; max. 80 Teilnehmende pro Stunde.
- Schüler:innen nutzen eigene Smartphones oder Schulgeräte mit aktuellem Browser.
- Der Timer startet, wenn die Lehrkraft die Stunde startet (nicht nach Stundenplan).
- Die Administration hat bewusst **keinen** Einblick in Stunden anderer Lehrkräfte.
- „Nachlauf“ von 10 Minuten nach Stundenende, damit begonnene Reflexionen abgeschlossen werden können.

## 8. Projektstruktur

```
src/
  app/                 Seiten (App Router) und API-Routen
    lernen/            Schülerbereich während der Stunde (Ziel, Planen, Arbeiten, Hilfe, Reflexion, Strategien)
    lehrkraft/         Lehrkraftbereich (Übersicht, Räume, Dashboard, Beamer, Plakat, Einstellungen, Datenschutz)
    strategien/ training/ kompass/ info/ datenschutz/ beitreten/ r/[roomId]/
    api/               Route Handler (join, me, teacher, admin, auth)
  components/          UI, Kompass, Schüler-, Lehrkraft-, Strategie- und Trainingskomponenten
  lib/                 geteilte Logik: Kompass, Phasen, Zielcheck, Strategien, Empfehlungen, Coach, Trainings, Quellen
  server/              Stundenlogik, Laufzeitspeicher, Konten/Räume, Auth, Ratenbegrenzung, Sicherheitsprotokoll
scripts/               Lehrkraft anlegen, Demo-Daten, Komplett-Reset
tests/unit, tests/e2e  Vitest, Playwright
docs/                  Datenbankschema, Testkonzept
```

Technik: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, zod, Server-Sent Events. Schrift Open Sans (lokal eingebunden).
