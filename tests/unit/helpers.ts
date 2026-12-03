import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRoom, createTeacher, resetPersistentCache, type TeacherRole } from "@/server/persistent-store";
import { __resetRuntimeForTests } from "@/server/runtime-store";

/** Jede Testdatei erhält ein eigenes, leeres Datenverzeichnis und einen frischen Laufzeitspeicher. */
export function freshEnvironment() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "dalton-test-"));
  process.env.DATA_DIR = dir;
  resetPersistentCache();
  __resetRuntimeForTests();
  return dir;
}

let n = 0;
export function makeTeacher(role: TeacherRole = "teacher") {
  n++;
  // Für Rechte-Tests genügt ein Platzhalter-Hash; Login-Tests erzeugen echte Hashes.
  return createTeacher({ username: `lehrkraft${n}`, displayName: `Lehrkraft ${n}`, role, passwordHash: "x" });
}

export function makeRoom(ownerId: string, name = "Daltonraum") {
  return createRoom(ownerId, name);
}

export const MIN = 60_000;
