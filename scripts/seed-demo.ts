/**
 * Demo-Daten für Erprobung/Schulung: legt eine Admin- und eine Demo-Lehrkraft sowie zwei Räume an.
 * NICHT im Produktivbetrieb verwenden.
 *
 *   DALTON_DEMO_PASSWORD="ein-sicheres-passwort" npm run demo:seed
 */
import { checkPasswordPolicy, hashPassword } from "../src/server/passwords.ts";
import { createRoom, createTeacher, dataDir, getTeacherByUsername, listRoomsForTeacher } from "../src/server/persistent-store.ts";

async function main() {
  const password = process.env.DALTON_DEMO_PASSWORD;
  if (!password || !checkPasswordPolicy(password).ok) {
    console.error("Bitte DALTON_DEMO_PASSWORD mit mindestens 10 Zeichen setzen.");
    process.exit(1);
  }
  const hash = await hashPassword(password);
  const admin = getTeacherByUsername("admin") ?? createTeacher({ username: "admin", displayName: "Schuladministration", role: "admin", passwordHash: hash });
  const demo = getTeacherByUsername("demo") ?? createTeacher({ username: "demo", displayName: "Demo-Lehrkraft", role: "teacher", passwordHash: hash });
  if (listRoomsForTeacher(demo.id).length === 0) {
    createRoom(demo.id, "Daltonraum A 104");
    createRoom(demo.id, "Selbstlernzentrum");
  }
  const rooms = listRoomsForTeacher(demo.id);
  console.log(`✔ Demo-Daten in ${dataDir()}`);
  console.log(`  Konten: admin (${admin.role}), demo (${demo.role}) – Passwort aus DALTON_DEMO_PASSWORD`);
  for (const r of rooms) console.log(`  Raum „${r.name}“ – QR-Kennung ${r.publicId}`);
}

main();
