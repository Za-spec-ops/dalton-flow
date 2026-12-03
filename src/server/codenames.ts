/** Codenamen für die Serverversion – kryptografisch sichere Zufallszahlen (node:crypto). */
import { randomInt } from "node:crypto";
import { makeCodename } from "@/lib/codenames";

export function generateCodename(taken: ReadonlySet<string>): string {
  return makeCodename((n) => randomInt(n), taken);
}
