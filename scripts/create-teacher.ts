/**
 * Lehrkraftkonto anlegen (Erstinstallation: erste Administrator:in).
 *
 *   npm run teacher:create -- --username mueller --name "Frau Müller" [--admin]
 *
 * Das Passwort wird interaktiv (verdeckt) abgefragt oder – für Automatisierung – aus der
 * Umgebungsvariablen DALTON_NEW_PASSWORD gelesen. Es wird nie als Kommandozeilenargument übergeben,
 * damit es nicht in der Shell-Historie landet.
 */
import { createInterface } from "node:readline";
import { checkPasswordPolicy, hashPassword } from "../src/server/passwords.ts";
import { createTeacher, dataDir } from "../src/server/persistent-store.ts";

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

function askHidden(question: string): Promise<string> {
  return new Promise((resolve) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    const out = rl as unknown as { _writeToOutput: (s: string) => void; output: NodeJS.WriteStream };
    let muted = false;
    out._writeToOutput = (s: string) => {
      if (!muted) process.stdout.write(s);
    };
    rl.question(question, (answer) => {
      rl.close();
      process.stdout.write("\n");
      resolve(answer);
    });
    muted = true;
  });
}

async function main() {
  const username = arg("username");
  if (!username) {
    console.error('Aufruf: npm run teacher:create -- --username <name> [--name "Anzeigename"] [--admin]');
    process.exit(1);
  }
  if (!/^[A-Za-z0-9._-]{3,40}$/.test(username)) {
    console.error("Benutzername: 3–40 Zeichen, nur Buchstaben a–z, Ziffern, Punkt, Bindestrich, Unterstrich.");
    process.exit(1);
  }
  const displayName = arg("name") ?? username;
  const role = process.argv.includes("--admin") ? "admin" : "teacher";

  let password = process.env.DALTON_NEW_PASSWORD;
  if (!password) {
    password = await askHidden("Passwort (mind. 10 Zeichen): ");
    const repeat = await askHidden("Passwort wiederholen: ");
    if (password !== repeat) {
      console.error("Die Passwörter stimmen nicht überein.");
      process.exit(1);
    }
  }
  const policy = checkPasswordPolicy(password, username);
  if (!policy.ok) {
    console.error(policy.message);
    process.exit(1);
  }
  try {
    const t = createTeacher({ username, displayName, role, passwordHash: await hashPassword(password) });
    console.log(`✔ Konto „${t.username}“ (${t.role === "admin" ? "Administrator:in" : "Lehrkraft"}) angelegt in ${dataDir()}`);
  } catch (e) {
    console.error(`✖ ${(e as Error).message}`);
    process.exit(1);
  }
}

main();
