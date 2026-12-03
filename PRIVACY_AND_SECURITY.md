# DALTON FLOW – Datenschutz und Sicherheit

> **Wichtiger Hinweis:** Dieses Dokument beschreibt das **technische Verhalten** der Software und die eingebauten Schutzmaßnahmen.
> Es ist **keine datenschutzrechtliche Prüfung und keine Freigabe**. Ob und wie DALTON FLOW an einer Schule eingesetzt werden darf,
> entscheidet die Schulleitung als Verantwortliche nach Beteiligung der/des behördlichen Datenschutzbeauftragten
> (vgl. Art. 4 Nr. 7, Art. 24 DSGVO; § 120 ff. SchulG NRW; VO-DV I). Abschnitt 9 listet die offenen Prüfpunkte.

## 1. Leitprinzipien

| Prinzip | Umsetzung |
|---|---|
| Datenminimierung (Art. 5 Abs. 1 lit. c DSGVO) | Schüler:innen geben **keine** Namen, E-Mail-Adressen, Klassen oder Passwörter ein. Es werden nur Daten verarbeitet, die für die laufende Stunde nötig sind. |
| Speicherbegrenzung (Art. 5 Abs. 1 lit. e) | Schülerdaten liegen **ausschließlich im Arbeitsspeicher** und werden spätestens 10 Minuten nach Stundenende gelöscht. Es gibt keine Datenbank, keine Backups und keine Logs mit Schülerdaten. |
| Privacy by Design & Default (Art. 25) | Teilen der Konzentrations-Selbsteinschätzung: aus. Konzentrationsimpulse: aus. Reflexions-Freitexte: verlassen das Gerät nicht. Vorsatz: nur auf ausdrücklichen Wunsch, lokal, max. 14 Tage. |
| Pseudonymisierung (Art. 4 Nr. 5, Art. 32) | Zufällige Codenamen (z. B. „Lernfuchs-27“), für jede Stunde neu. Die App kennt keine Zuordnung zu realen Personen. |
| Keine Weitergabe | Keine Tracker, keine Analysedienste, keine externen Schriften/CDNs, **keine KI-Dienste**, keine Drittanbieter-Cookies. Die App lädt keinerlei Ressourcen von fremden Servern (per CSP erzwungen). |
| Keine Überwachung | Keine Erfassung von Tippverhalten, Verweildauer, Klickpfaden, Standort, Geräte-IDs. Eingaben werden erst auf ausdrückliche Bestätigung („Ziel festlegen“, „Plan speichern“) übertragen. |

## 2. Rollen

| Rolle | Zugang | Darf |
|---|---|---|
| Schüler:in | QR-Code des Raums + 6-stelliger, wechselnder Stundencode. Kein Konto. | Eigene Daten der laufenden Stunde eingeben, ändern, löschen („Stunde verlassen“). Sieht keine Daten anderer. |
| Lehrkraft | Konto (Benutzername + Passwort) | Eigene Räume anlegen/verwalten, Räume mit Kolleg:innen teilen, Stunden in eigenen/geteilten Räumen starten, beenden, zurücksetzen; Daten der **laufenden** Stunde in diesen Räumen sehen. |
| Mitglied eines geteilten Raums | Konto | Stunden im Raum durchführen; den Raum nicht umbenennen, löschen oder teilen. |
| Administration | Konto mit Rolle `admin` | Lehrkraftkonten anlegen, sperren, Passwort zurücksetzen, löschen; Sicherheitsprotokoll einsehen. **Kein** Zugriff auf Räume und Stunden anderer (technisch getestet). |
| Betrieb (Server-Admin) | Shell-Zugriff | Technisch Zugriff auf Arbeitsspeicher und Dateien – organisatorisch zu regeln (Abschnitt 9). |

## 3. Datenfluss

```mermaid
flowchart LR
  subgraph Gerät der Schüler:in
    A[Browser] -- "localStorage: Entwürfe (≤3 h),\nReflexionstexte, Vorsatz (opt-in, ≤14 Tage)" --- L[(Gerät)]
  end
  subgraph Server DALTON FLOW
    R[(Arbeitsspeicher\nStunde · Codenamen · Ziele · Schritte · Hilfeanfragen)]
    F[(data/app-data.json\nLehrkräfte · Räume)]
    S[(data/security-log.json\nAnmeldungen · Kontoänderungen · 14 Tage)]
  end
  subgraph Gerät der Lehrkraft
    T[Dashboard]
  end
  A -- "HTTPS: Beitritt (Raum-ID + Code)\nbestätigte Ziele/Schritte/Hilfe\nReflexion: nur fertig/Ziel erreicht/Unterstützungswunsch" --> R
  R -- "SSE: eigener Zustand + Impuls" --> A
  R -- "SSE: Codenamen, Status, Ziel, Schritte, Hilfeanfragen\nZielerreichung nur als Summe" --> T
  T -- "HTTPS: Start/Ende/Reset, Impuls, Hilfe annehmen, Nachricht" --> R
  T -- "Login, Raumverwaltung" --> F
  F -. "Ereignisse ohne Schülerdaten" .-> S
```

Textfassung:
1. Die Schüler:in scannt das Raumplakat. Die URL enthält **nur die öffentliche Raum-ID** (8 Zeichen, keine personenbezogenen Daten).
2. Sie gibt den Stundencode ein (Body einer POST-Anfrage, nie in der URL). Der Server erzeugt einen Codenamen und ein zufälliges
   256-Bit-Token; im Cookie `df_p` (httpOnly) liegt das Token, im Server **nur dessen SHA-256-Hash**.
3. Ziele, Schritte und Hilfeanfragen werden auf Bestätigung übertragen und liegen im Arbeitsspeicher des Serverprozesses.
4. Die Lehrkraft erhält per Server-Sent Events eine **gefilterte Sicht** (`toTeacherParticipant`): ohne Wenn-dann-Pläne, ohne
   gewählte Strategien, ohne Reflexionsinhalte, Konzentration nur bei Opt-in, Zielerreichung nur aggregiert.
5. Stundenende (55 min) + Nachlauf (10 min) → automatische Löschung; „Beenden“ und „Zurücksetzen“ löschen sofort.

## 4. Welche Daten, wo, wie lange

| Daten | Personenbezug | Speicherort | Sichtbar für | Löschung |
|---|---|---|---|---|
| Codename, Unterstützungsstufe | pseudonym | Server-RAM | Lehrkräfte des Raums | Stundenende + Nachlauf, Beenden, Zurücksetzen, „Stunde verlassen“, Neustart des Servers |
| Lernziel, Erfolgskriterium, geplante Minuten | pseudonym; Freitext kann identifizierende Angaben enthalten | Server-RAM | Lehrkräfte des Raums | wie oben |
| Arbeitsschritte (Text, erledigt) | pseudonym | Server-RAM | Lehrkräfte des Raums | wie oben |
| Hilfeanfrage (Art, optionaler Hinweis ≤200 Zeichen, Zeit) | pseudonym | Server-RAM | Lehrkräfte des Raums | „Erledigt“ oder wie oben |
| Konzentrations-Selbsteinschätzung (1–5) | pseudonym | Server-RAM | nur bei Opt-in | wie oben |
| Wenn-dann-Pläne, gewählte Strategien | pseudonym | Server-RAM | **nur** die Schüler:in | wie oben |
| Reflexion: abgeschlossen, Unterstützungswunsch | pseudonym | Server-RAM | Lehrkräfte des Raums | wie oben |
| Reflexion: Ziel erreicht ja/teilweise/nein | pseudonym | Server-RAM | Lehrkräfte nur als Summe | wie oben |
| Reflexions-Freitexte, Entwürfe | ggf. identifizierend | **nur Gerät** (localStorage) | niemand außer dem Gerät | Stundenende/Verlassen; spätestens 3 h (beim nächsten Öffnen) |
| Vorsatz für die nächste Stunde | ggf. identifizierend | **nur Gerät**, nur auf Wunsch | niemand außer dem Gerät | durch die Schüler:in; spätestens 14 Tage |
| Nachricht der Lehrkraft an Codename | pseudonym | Server-RAM, nur die jeweils letzte | Lehrkraft, Empfänger:in | Schließen durch Empfänger:in, Stundenende |
| Teilnahme-Token | – | Cookie `df_p` (httpOnly, SameSite=Lax), Server nur Hash | – | Ablauf zum Stundenende + Nachlauf |
| Lehrkraftkonto: Benutzername, Anzeigename, Rolle, scrypt-Hash, Zeitstempel | personenbezogen (Beschäftigtendaten) | `data/app-data.json` (Rechte 0600) | Administration | bei Kontolöschung |
| Räume: Name, öffentliche Raum-ID, Eigentümer:in, Mitglieder | Bezug zu Lehrkräften | `data/app-data.json` | Eigentümer:in, Mitglieder | bei Raumlöschung |
| Lehrkraft-Sitzung | – | Cookie `df_t` (httpOnly), Server nur Hash im RAM | – | Abmelden, 120 min Inaktivität, 12 h absolut, Passwortwechsel, Sperrung |
| Sicherheitsprotokoll: Zeit, Ereignistyp, Benutzername der Lehrkraft, Raumname | Beschäftigtendaten | `data/security-log.json` | Administration | nach `SECURITY_LOG_RETENTION_DAYS` (Standard 14 Tage) |
| Ratenbegrenzung: gesalzener IP-Hash, Zähler | nicht rückrechenbar (Salz pro Prozess, nur RAM) | Server-RAM | niemand | nach Ablauf des Zeitfensters |

**Nicht gespeichert:** Klarnamen von Schüler:innen, IP-Adressen (in der App), User-Agents, Standort, Tastatureingaben, Verweildauer,
Verläufe über mehrere Stunden, Exporte. Das Sicherheitsprotokoll protokolliert bei fehlgeschlagenen Anmeldungen den Benutzernamen
**nur, wenn das Konto existiert** (sonst könnten vertippte Passwörter im Protokoll landen).

## 5. Technische und organisatorische Maßnahmen (Art. 32 DSGVO) – Stand der Implementierung

### Authentifizierung und Sitzungen
- Passwörter: scrypt (N = 2¹⁶, r = 8, p = 1, 16-Byte-Salz, 64-Byte-Schlüssel), Vergleich in konstanter Zeit.
- Passwortrichtlinie: mindestens 10 Zeichen, nicht der Benutzername, Liste häufiger Passwörter.
- Login-Sperre: 5 Fehlversuche je Benutzername in 15 min; 30 Versuche je (gehashter) IP in 15 min.
- Schutz vor Konto-Enumeration: einheitliche Fehlermeldung und Dummy-Hash-Prüfung bei unbekannten Benutzernamen.
- Sitzungstoken: 256 Bit Zufall, im Server nur SHA-256-Hash; Cookies `httpOnly`, `SameSite=Lax`, `Secure` in Produktion.
- Sitzungen werden bei Passwortwechsel (außer der aktuellen), Sperrung und Löschung des Kontos ungültig.

### Zugriffskontrolle
- Jede Lehrkraft-API prüft serverseitig Eigentum/Mitgliedschaft (`requireRoomAccess`); fremde Räume antworten mit **404** (keine Bestätigung der Existenz).
- Die Rolle Administration gewährt **keinen** Zugriff auf Räume oder Stunden.
- Schüler-Endpunkte geben nur den eigenen Zustand zurück (`toStudentSnapshot`), nie den Beitrittscode oder Daten anderer.
- Mindestens eine aktive Administration bleibt erhalten (kein versehentliches Aussperren).

### Beitritt zu Stunden
- Stundencode: 6 Ziffern (10⁶ Möglichkeiten), wechselt alle 5 min; der vorherige Code bleibt 5 min gültig.
- Ratenbegrenzung 60 Beitrittsversuche/min je IP-Hash; **nach 60 Fehlversuchen in 5 min wird der Code automatisch erneuert**
  und die Lehrkraft erhält einen Hinweis. Lehrkräfte können den Code jederzeit manuell erneuern.
- Maximal 80 Teilnehmende pro Stunde. Kein Beitritt nach Ende der regulären Stundenzeit.

### Web-Sicherheit
- **CSRF:** Zustandsändernde Anfragen erfordern einen Origin-Header des eigenen Hosts (Fallback `Sec-Fetch-Site`) **und**
  `Content-Type: application/json` (einfache Formular-POSTs fremder Seiten scheitern). Zusätzlich `SameSite=Lax`.
- **XSS:** React escaped alle Ausgaben; `dangerouslySetInnerHTML` nur für serverseitig erzeugte QR-SVGs aus eigener URL.
  CSP `default-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`.
- **SQL-Injection:** keine SQL-Datenbank; alle Eingaben werden mit zod-Schemata validiert (Typen, Längen, erlaubte Werte), Request-Bodys auf 32 KB begrenzt, Steuerzeichen entfernt.
- **Header:** HSTS (Produktion), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`,
  `Cross-Origin-Opener-Policy: same-origin`, restriktive `Permissions-Policy` (keine Kamera, kein Mikrofon, kein Standort), kein `X-Powered-By`.
- **Keine sensiblen Daten in URLs:** Codes, Tokens und Eingaben stehen nur in POST-Bodys oder httpOnly-Cookies. Die URL enthält höchstens die öffentliche Raum-ID.
- `robots: noindex` auf allen Seiten; `Cache-Control: no-store` für alle API-Antworten.
- Persistente Dateien: atomisches Schreiben (temp + rename), Dateirechte 0600, Verzeichnis 0700.
- Abhängigkeiten: `npm audit` ohne bekannte Schwachstellen (Stand der Übergabe); minimale Abhängigkeiten (next, react, zod, qrcode, lucide-react, Schriftart).

### Automatisierte Prüfungen
Zugriffskontrolle, Beitrittsschutz, CSRF-Abwehr, Sicherheits-Header, Datenminimierung der Snapshots und das Löschkonzept sind
durch Unit- und E2E-Tests abgesichert (siehe `docs/TESTKONZEPT.md`).

## 6. Löschkonzept (zusammengefasst)

| Auslöser | Wirkung |
|---|---|
| Minute 55 + Nachlauf (`LESSON_GRACE_MINUTES`, Standard 10) | Hintergrundprozess (alle 5 s) löscht die Stunde mit allen Teilnahmen; offene Geräte zeigen „Stunde beendet“ und löschen lokale Entwürfe. |
| Lehrkraft: „Beenden“ | sofortige Löschung aller Schülerdaten der Stunde |
| Lehrkraft: „Zurücksetzen“ | sofortige Löschung + neue Stunde mit neuem Code; alte Tokens sind ungültig |
| Lehrkraft: „Aus der Stunde entfernen“ | sofortige Löschung der Daten dieses Codenamens |
| Schüler:in: „Stunde verlassen“ | sofortige Löschung der eigenen Daten auf Server und Gerät |
| Neustart des Servers | alle Stundendaten sind weg (nur RAM) |
| Gerät | Entwürfe ≤ 3 h; Vorsatz ≤ 14 Tage oder sofort per Papierkorb-Symbol |
| Sicherheitsprotokoll | Einträge älter als 14 Tage (konfigurierbar) werden beim nächsten Schreiben entfernt |
| Lehrkraftkonto / Raum | Löschung durch Administration bzw. Eigentümer:in |
| Komplett-Reset | `npm run data:reset -- --yes` löscht Konten, Räume, Protokoll |

## 7. Verbleibende Risiken (ehrlich benannt)

1. **Pseudonymität ist nicht Anonymität.** Wer neben einer Schüler:in sitzt, kann den Codenamen sehen; Lehrkräfte können im
   Raum Codenamen Personen zuordnen. Organisatorische Regel: keine Zuordnung notieren (steht im Lehrkraft-Datenschutzbereich).
2. **Freitexte können identifizierend sein** (z. B. Namen im Lernziel). Die App weist Schüler:innen darauf hin, kann es aber nicht verhindern.
3. **IP-Adressen auf Infrastrukturebene:** Die App speichert keine IPs, aber ein vorgeschalteter Reverse Proxy, Webserver oder
   das Hosting tut dies oft standardmäßig. → Proxy-Logs abschalten oder kurz befristen (Beispiel in README).
4. **CSP mit `'unsafe-inline'` für Skripte:** Nötig für Next.js-Inline-Skripte. Härtung über Nonce-basierte CSP via Middleware/Proxy ist möglich, aber nicht umgesetzt.
5. **Ein Serverprozess, Zustand im RAM:** Bei Absturz/Neustart gehen laufende Stunden verloren (datenschutzfreundlich, aber störend).
   Horizontale Skalierung erfordert einen gemeinsamen flüchtigen Speicher (z. B. Redis ohne Persistenz) – nicht umgesetzt.
6. **Betrieb:** Server-Administrator:innen können technisch auf den Arbeitsspeicher zugreifen. Vertrauenswürdiges, EU-basiertes Hosting erforderlich.
7. **Gemeinsam genutzte Schulgeräte:** localStorage-Entwürfe bleiben bis zu 3 h; Vorsatz bis zu 14 Tage, falls gemerkt. Hinweis wird angezeigt.
8. **Kein Penetrationstest, kein externes Audit** durchgeführt. Die Tests decken die beschriebenen Regeln ab, nicht alle denkbaren Angriffe.
9. **Login-Sperre per Benutzername** kann missbraucht werden, um eine Lehrkraft 15 min auszusperren (bewusster Zielkonflikt zugunsten von Brute-Force-Schutz).
10. **Keine Zwei-Faktor-Authentifizierung** für Lehrkräfte. Anbindung an ein Schul-IdP (z. B. SAML/OIDC über LOGINEO NRW) wäre eine Härtung – nicht umgesetzt.

## 8. Rechtsgrundlagen – Einschätzung, keine Bewertung

Die folgenden Punkte sind **Hinweise für die Prüfung**, keine rechtliche Bewertung:
- Verarbeitung von Schülerdaten zur Unterrichtsgestaltung: in NRW typischerweise § 120 SchulG NRW i. V. m. VO-DV I und
  Art. 6 Abs. 1 lit. e DSGVO – zu prüfen, ob pseudonyme Lernprozessdaten davon gedeckt sind und ob die Nutzung freiwillig/verpflichtend ist.
- Verarbeitung von Lehrkräftedaten: Beschäftigtendatenschutz (§ 18 DSG NRW), ggf. Mitbestimmung des Personalrats (Leistungs- und Verhaltenskontrolle ist durch die App nicht vorgesehen; das Sicherheitsprotokoll enthält aber Anmeldezeitpunkte).
- Lokaler Speicher auf Endgeräten (localStorage, Cookies): technisch notwendig bzw. auf ausdrücklichen Wunsch (§ 25 TDDDG) – zu prüfen.

## 9. Offene Punkte für die datenschutzrechtliche Prüfung vor dem Einsatz

- [ ] Verzeichnis von Verarbeitungstätigkeiten (Art. 30 DSGVO) durch die Schule anlegen.
- [ ] Datenschutzinformation nach Art. 13 DSGVO für Schüler:innen/Eltern und Lehrkräfte erstellen (die App-Seite `/datenschutz` ist eine kindgerechte Ergänzung, kein Ersatz).
- [ ] Hosting festlegen (Schulträger-Rechenzentrum oder EU-Anbieter); Auftragsverarbeitungsvertrag (Art. 28) abschließen.
- [ ] Schwellwertanalyse / ggf. Datenschutz-Folgenabschätzung (Art. 35) – Minderjährige, aber geringe Datenmenge und kurze Speicherdauer.
- [ ] Klären, ob die Nutzung durch Schüler:innen **freiwillig** ist und welche analoge Alternative (Lernkarte `/kompass`) angeboten wird.
- [ ] Beteiligung des Personalrats (Lehrkraftkonten, Sicherheitsprotokoll).
- [ ] Organisatorische Regeln: keine Zuordnung von Codenamen, Beamer nur in der Beamer-Ansicht, Passwortvergabe, Kontolöschung bei Ausscheiden.
- [ ] Reverse-Proxy-Logs (IP-Adressen) deaktivieren oder auf wenige Tage begrenzen; TLS-Konfiguration prüfen.
- [ ] Nutzung privater Smartphones (BYOD) mit der Schulordnung abstimmen.
- [ ] Optional: externer Sicherheitstest vor dem produktiven Einsatz.

---

## Statische Version (GitHub Pages)

Die statische Version (`npm run build:pages`, Abschnitt 5.0 im README) hat **kein Backend**. Unterschiede zur Serverversion:

| Aspekt | Statische Version |
|---|---|
| Verarbeitung der Eingaben | ausschließlich im Browser des Geräts (`localStorage`); keine Übermittlung an Lehrkraft, Schule, Server oder Dritte – automatisiert geprüft (`tests/e2e-pages`: keine POST-Anfragen, keine fremden Hosts) |
| Gespeicherte Schlüssel | `df.lesson` (Stunde: Startzeit, Länge, Codename, Ziel, Schritte, Wenn-dann-Pläne, Reflexionsstatus), `df.draft.*` (Entwürfe, max. 3 h), `df.vorsatz` (nur auf ausdrücklichen Wunsch, max. 14 Tage), `df.clock` (nur Stundenuhr der Lehrkraft: Startzeit und Länge) |
| Löschung | automatisch 10 Minuten nach Stundenende (beim nächsten Öffnen bzw. alle 15 s während die App offen ist), sofort mit „Stunde beenden“ |
| Codename | wird im Browser mit Krypto-Zufall ausgelost (gleiche Wortlisten wie die Serverversion), liegt nur im Gerät und wird mit der Stunde gelöscht; die Lehrkraft erfährt ihn nur, wenn die Schülerin/der Schüler ihn nennt. Ohne Server ist keine Kollisionsprüfung möglich (≈ 1 % Wahrscheinlichkeit für eine Doppelung bei 30 Personen) → „Anderen Namen auslosen“ |
| Beitrittscode, Cookies | entfallen |
| Hilfe | keine Anfrage; Hinweis, sich per Handzeichen zu melden |
| Hosting | GitHub Pages (GitHub Inc., USA). Beim Abruf der Seite verarbeitet GitHub technisch bedingt Verbindungsdaten (u. a. IP-Adresse, Zeitpunkt, User-Agent) in eigener Verantwortung/Protokollierung. Eingaben in der App sind davon nicht betroffen. |
| Sicherheitsheader | GitHub Pages erlaubt keine eigenen HTTP-Header (keine CSP per Header). Da die Seite keine Daten sendet und keine Fremdinhalte lädt, ist das Risiko gering. |

**Verbleibende Risiken der statischen Version**

1. Auf **geteilten Geräten** kann die nächste Person die Eingaben sehen, solange die Stunde noch nicht abgelaufen ist → am Ende „Stunde beenden“ tippen (steht in der App und auf der Datenschutzseite).
2. **Drittlandbezug beim Hosting**: Für den Abruf der Seite werden Verbindungsdaten an GitHub (USA) übertragen. Ob das für den Einsatz mit Schüler:innen zulässig ist, muss die Schule prüfen. Alternative: `dist-pages/` auf einem Webspace der Schule oder eines Anbieters in der EU ablegen (`PAGES_BASE_PATH` passend setzen).
3. Wer die Seite über ein öffentliches Repository veröffentlicht, macht den **Quellcode** öffentlich (er enthält keine Zugangsdaten oder personenbezogenen Daten).

Eine rechtliche Freigabe ist damit **nicht** erteilt; die Prüfpunkte aus Abschnitt 9 gelten sinngemäß.
