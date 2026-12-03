-- DALTON FLOW – Datenbankschema (PostgreSQL ≥ 14)
--
-- STATUS: Referenzschema. Die ausgelieferte Version speichert dieselben Daten in data/app-data.json
-- (src/server/persistent-store.ts). Für Mehrserverbetrieb kann ein PostgreSQL-Adapter mit identischer
-- Schnittstelle implementiert werden; dieses Schema beschreibt die Zielstruktur.
--
-- WICHTIG: Es gibt bewusst KEINE Tabellen für Schüler:innen, Teilnahmen, Ziele, Schritte oder Reflexionen.
-- Diese Daten existieren nur im Arbeitsspeicher während einer Stunde (src/server/runtime-store.ts).

CREATE TABLE teachers (
  id                  UUID PRIMARY KEY,
  username            VARCHAR(60)  NOT NULL UNIQUE CHECK (username ~ '^[a-z0-9._-]{3,40}$'),
  display_name        VARCHAR(80)  NOT NULL,
  role                VARCHAR(10)  NOT NULL CHECK (role IN ('admin', 'teacher')),
  password_hash       TEXT         NOT NULL,              -- scrypt$N$r$p$salt$hash
  active              BOOLEAN      NOT NULL DEFAULT TRUE,
  created_at          TIMESTAMPTZ  NOT NULL DEFAULT now(),
  password_changed_at TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE rooms (
  id          UUID PRIMARY KEY,
  public_id   CHAR(8)      NOT NULL UNIQUE CHECK (public_id ~ '^[A-HJKMNP-Z2-9]{8}$'), -- steht im QR-Code
  name        VARCHAR(60)  NOT NULL,
  owner_id    UUID         NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT now()
);
CREATE INDEX rooms_owner_idx ON rooms(owner_id);

-- Geteilte Räume: Mitglieder dürfen Stunden durchführen, aber den Raum nicht verwalten.
CREATE TABLE room_members (
  room_id    UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  teacher_id UUID NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  PRIMARY KEY (room_id, teacher_id)
);

-- Sicherheitsprotokoll ohne Schülerdaten und ohne IP-Adressen. Aufbewahrung: SECURITY_LOG_RETENTION_DAYS.
CREATE TABLE security_log (
  id       BIGSERIAL PRIMARY KEY,
  at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  type     VARCHAR(40) NOT NULL,      -- login.success, login.failure, room.created, lesson.reset, …
  actor    VARCHAR(60),               -- Benutzername der Lehrkraft (bei login.failure nur, wenn das Konto existiert)
  detail   VARCHAR(200)               -- z. B. Raumname
);
CREATE INDEX security_log_at_idx ON security_log(at);

-- Löschjob (z. B. täglich):
-- DELETE FROM security_log WHERE at < now() - make_interval(days => 14);
