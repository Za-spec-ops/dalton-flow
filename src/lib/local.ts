"use client";
/**
 * Lokaler Gerätespeicher (localStorage) – nur Komfort und Ausfallsicherheit, nie Pflicht.
 * Alle Zugriffe sind abgesichert (privater Modus, blockierter Speicher).
 * Entwürfe werden beim Stundenende gelöscht; nichts davon wird an den Server übertragen.
 */
export function localGet<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function localSet(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* Speicher nicht verfügbar – ohne Entwurf weiterarbeiten */
  }
}

export function localRemove(key: string) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* ignorieren */
  }
}

export function localClearPrefix(prefix: string) {
  try {
    for (let i = window.localStorage.length - 1; i >= 0; i--) {
      const k = window.localStorage.key(i);
      if (k?.startsWith(prefix)) window.localStorage.removeItem(k);
    }
  } catch {
    /* ignorieren */
  }
}

const DRAFT_TTL = 3 * 60 * 60 * 1000;

/** Entwurf für den aktuellen Raum (überlebt Neuladen und Verbindungsabbrüche, max. 3 h). */
export function draftGet<T>(room: string, key: string): T | null {
  const k = `df.draft.${room}.${key}`;
  const d = localGet<{ at: number; v: T }>(k);
  if (!d) return null;
  if (!d.at || Date.now() - d.at > DRAFT_TTL) {
    localRemove(k);
    return null;
  }
  return d.v;
}

export function draftSet(room: string, key: string, v: unknown) {
  localSet(`df.draft.${room}.${key}`, { at: Date.now(), v });
}

/** Entfernt abgelaufene Entwürfe und Vorsätze (wird bei jedem Öffnen des Lernbereichs aufgerufen). */
export function sweepExpiredLocalData() {
  try {
    for (let i = window.localStorage.length - 1; i >= 0; i--) {
      const k = window.localStorage.key(i);
      if (!k?.startsWith("df.draft.")) continue;
      const d = localGet<{ at?: number }>(k);
      if (!d?.at || Date.now() - d.at > DRAFT_TTL) window.localStorage.removeItem(k);
    }
  } catch {
    /* ignorieren */
  }
  getResolution();
}

export function clearAllDrafts() {
  localClearPrefix("df.draft.");
  localClearPrefix("df.session.");
}

/**
 * Vorsatz für die nächste Stunde: wird nur auf ausdrücklichen Wunsch („Auf diesem Gerät merken“)
 * gespeichert, beim nächsten Zielsetzen angezeigt und nach 14 Tagen automatisch verworfen.
 */
const RESOLUTION_KEY = "df.vorsatz";
const RESOLUTION_TTL = 14 * 24 * 60 * 60 * 1000;

export function getResolution(): string | null {
  const r = localGet<{ text: string; at: number }>(RESOLUTION_KEY);
  if (!r?.text) return null;
  if (!r.at || Date.now() - r.at > RESOLUTION_TTL) {
    localRemove(RESOLUTION_KEY);
    return null;
  }
  return r.text;
}

export function saveResolution(text: string) {
  localSet(RESOLUTION_KEY, { text: text.slice(0, 300), at: Date.now() });
}

export function clearResolution() {
  localRemove(RESOLUTION_KEY);
}
