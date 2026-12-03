/**
 * Passwort-Hashing für Lehrkraftkonten mit scrypt (memory-hard, Node-Bordmittel).
 * Format: scrypt$N$r$p$saltB64$hashB64
 * Nur Node-Builtins importieren – wird auch von CLI-Skripten genutzt.
 */
import { randomBytes, scrypt as scryptCb, timingSafeEqual, type ScryptOptions } from "node:crypto";

const N = 2 ** 16;
const R = 8;
const P = 1;
const KEYLEN = 64;
const MAXMEM = 256 * 1024 * 1024;

function scrypt(password: string, salt: Buffer, keylen: number, opts: ScryptOptions): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scryptCb(password, salt, keylen, opts, (err, key) => (err ? reject(err) : resolve(key)));
  });
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await scrypt(password.normalize("NFKC"), salt, KEYLEN, { N, r: R, p: P, maxmem: MAXMEM });
  return `scrypt$${N}$${R}$${P}$${salt.toString("base64")}$${hash.toString("base64")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const parts = stored.split("$");
  if (parts.length !== 6 || parts[0] !== "scrypt") return false;
  const [, n, r, p, saltB64, hashB64] = parts;
  const expected = Buffer.from(hashB64, "base64");
  const actual = await scrypt(password.normalize("NFKC"), Buffer.from(saltB64, "base64"), expected.length, {
    N: Number(n),
    r: Number(r),
    p: Number(p),
    maxmem: MAXMEM,
  });
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

/** Ein gültiger Dummy-Hash, damit fehlgeschlagene Logins bei unbekannten Nutzernamen gleich lange dauern. */
let dummyHash: Promise<string> | null = null;
export function getDummyHash(): Promise<string> {
  dummyHash ??= hashPassword(randomBytes(16).toString("hex"));
  return dummyHash;
}

export interface PasswordPolicyResult {
  ok: boolean;
  message?: string;
}

/** Passwortregeln in Anlehnung an BSI/NIST: Länge vor Komplexität. */
export function checkPasswordPolicy(password: string, username = ""): PasswordPolicyResult {
  if (password.length < 10) return { ok: false, message: "Das Passwort muss mindestens 10 Zeichen lang sein." };
  if (password.length > 200) return { ok: false, message: "Das Passwort ist zu lang (max. 200 Zeichen)." };
  if (username && password.toLowerCase().includes(username.toLowerCase()))
    return { ok: false, message: "Das Passwort darf den Benutzernamen nicht enthalten." };
  const weak = ["passwort123", "password123", "1234567890", "qwertzuiop", "dalton12345", "daltonflow1"];
  if (weak.includes(password.toLowerCase())) return { ok: false, message: "Dieses Passwort ist zu leicht zu erraten." };
  return { ok: true };
}
