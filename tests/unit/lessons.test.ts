import { beforeEach, describe, expect, it } from "vitest";
import {
  applyStudentAction,
  applyTeacherAction,
  endLesson,
  FAILED_JOIN_THRESHOLD,
  getActiveLesson,
  getParticipantByToken,
  joinLesson,
  leaveLesson,
  maintainAll,
  resetLesson,
  startLesson,
  toStudentSnapshot,
  toTeacherSnapshot,
} from "@/server/lessons";
import { onLessonEvent, runtime } from "@/server/runtime-store";
import { freshEnvironment, makeRoom, makeTeacher, MIN } from "./helpers";

const T0 = 1_800_000_000_000;

function setup() {
  freshEnvironment();
  const teacher = makeTeacher();
  const room = makeRoom(teacher.id, "A 104");
  const lesson = startLesson(room, teacher, T0);
  return { teacher, room, lesson };
}

function join(room: ReturnType<typeof makeRoom>, code: string, now = T0 + MIN) {
  return joinLesson(room, code, now);
}

describe("Beitritt ohne personenbezogene Daten", () => {
  let ctx: ReturnType<typeof setup>;
  beforeEach(() => (ctx = setup()));

  it("[T01] Beitritt benötigt nur den Raum und den Stundencode – keine persönlichen Angaben", () => {
    // Signatur: joinLesson(room, code, now) – es gibt keinen Parameter für Name, E-Mail o. Ä.
    const { participant, token } = join(ctx.room, ctx.lesson.joinCode);
    expect(participant.codename).toMatch(/^[A-ZÄÖÜ][\p{L}]+-\d{2}$|^Session-[A-Z0-9]{4}$/u);
    expect(token.length).toBeGreaterThanOrEqual(40);
    const keys = Object.keys(participant).sort();
    expect(keys).not.toContain("name");
    expect(keys).not.toContain("email");
    expect(keys).not.toContain("ip");
    expect(keys).not.toContain("userAgent");
  });

  it("[T02] jede Teilnahme erhält einen zufälligen Codenamen und ein zufälliges Token", () => {
    const a = join(ctx.room, ctx.lesson.joinCode);
    const b = join(ctx.room, ctx.lesson.joinCode);
    expect(a.token).not.toBe(b.token);
    expect(a.participant.id).not.toBe(b.participant.id);
    // Nur der Hash des Tokens wird gespeichert
    expect(a.participant.tokenHash).not.toBe(a.token);
    expect(JSON.stringify([...runtime().participantIndex.keys()])).not.toContain(a.token);
  });

  it("[T03] Codenamen sind innerhalb einer Stunde eindeutig (80 Teilnahmen)", () => {
    const names = new Set<string>();
    for (let i = 0; i < 80; i++) names.add(join(ctx.room, ctx.lesson.joinCode).participant.codename);
    expect(names.size).toBe(80);
    expect(() => join(ctx.room, ctx.lesson.joinCode)).toThrow(/voll/);
  });

  it("[T14] falscher Code, keine laufende Stunde oder abgelaufene Stunde verhindern den Beitritt", () => {
    const wrong = ctx.lesson.joinCode === "000000" ? "111111" : "000000";
    expect(() => join(ctx.room, wrong)).toThrow(/Code stimmt nicht/);
    const other = makeRoom(ctx.teacher.id, "ohne Stunde");
    expect(() => joinLesson(other, ctx.lesson.joinCode, T0)).toThrow(/keine Daltonstunde/);
    expect(() => join(ctx.room, ctx.lesson.joinCode, T0 + 56 * MIN)).toThrow(/zu Ende/);
  });

  it("[T14] nach vielen Fehlversuchen wird der Code automatisch erneuert", () => {
    const old = ctx.lesson.joinCode;
    for (let i = 0; i < FAILED_JOIN_THRESHOLD; i++) {
      try {
        join(ctx.room, String((Number(old) + 1 + i) % 1_000_000).padStart(6, "0"));
      } catch {
        /* erwartet */
      }
    }
    expect(ctx.lesson.joinCode).not.toBe(old);
    expect(ctx.lesson.securityNotice).toBeTruthy();
    expect(() => join(ctx.room, old)).toThrow();
  });

  it("Beitrittscode rotiert; der vorherige bleibt kurz gültig", () => {
    const first = ctx.lesson.joinCode;
    getActiveLesson(ctx.room.id, T0 + 5 * MIN + 1);
    expect(ctx.lesson.joinCode).not.toBe(first);
    expect(() => join(ctx.room, first, T0 + 6 * MIN)).not.toThrow();
    expect(() => join(ctx.room, first, T0 + 10 * MIN + 2)).toThrow();
  });
});

describe("Schüleraktionen", () => {
  let ctx: ReturnType<typeof setup>;
  beforeEach(() => (ctx = setup()));

  it("[T05] Lernziel festlegen (bereinigt und begrenzt)", () => {
    const { participant: p } = join(ctx.room, ctx.lesson.joinCode);
    applyStudentAction(ctx.lesson, p, {
      type: "setGoal",
      goal: { category: "aufgabe", text: "  Aufgaben 3–6\u0007 auf S. 84 " + "x".repeat(500), criterion: "Lösungen stimmen", plannedMinutes: 30, concentration: 4, shareConcentration: false },
    });
    expect(p.goal?.text.startsWith("Aufgaben 3–6  auf S. 84")).toBe(true);
    expect(p.goal!.text.length).toBeLessThanOrEqual(300);
    expect(() => applyStudentAction(ctx.lesson, p, { type: "setGoal", goal: { ...p.goal!, text: "   " } })).toThrow();
  });

  it("[T06] Arbeitsschritte anlegen, abhaken und ergänzen", () => {
    const { participant: p } = join(ctx.room, ctx.lesson.joinCode);
    applyStudentAction(ctx.lesson, p, {
      type: "setPlan",
      steps: [{ text: "Text lesen" }, { text: "Aufgabe 1" }, { text: "   " }],
      ifThen: [{ when: "ich nicht weiterkomme", then: "lese ich das Beispiel" }],
      strategyIds: ["active-recall", "gibt-es-nicht"],
      confirm: true,
    });
    expect(p.steps).toHaveLength(2);
    expect(p.strategyIds).toEqual(["active-recall"]);
    expect(p.planConfirmed).toBe(true);
    applyStudentAction(ctx.lesson, p, { type: "toggleStep", stepId: p.steps[0].id, done: true });
    expect(p.steps[0].done).toBe(true);
    applyStudentAction(ctx.lesson, p, { type: "addStep", text: "Kontrollieren" });
    expect(p.steps).toHaveLength(3);
    const view = toTeacherSnapshot(ctx.room, ctx.lesson, T0 + 2 * MIN).lesson!.participants[0];
    expect(view.stepsDone).toBe(1);
    expect(view.currentStep).toBe("Aufgabe 1");
  });

  it("[T07] Unterstützungsanfrage erscheint im Lehrkraft-Snapshot und durchläuft drei Zustände", () => {
    const { participant: p } = join(ctx.room, ctx.lesson.joinCode);
    applyStudentAction(ctx.lesson, p, { type: "requestSupport", supportType: "nicht-weiter", note: "Aufgabe 4b" }, T0 + 20 * MIN);
    let v = toTeacherSnapshot(ctx.room, ctx.lesson).lesson!.participants[0];
    expect(v.status).toBe("braucht-unterstuetzung");
    expect(v.support.type).toBe("nicht-weiter");
    applyTeacherAction(ctx.lesson, { type: "ackSupport", participantId: p.id }, T0 + 21 * MIN);
    v = toTeacherSnapshot(ctx.room, ctx.lesson).lesson!.participants[0];
    expect(v.support.status).toBe("acknowledged");
    expect(toStudentSnapshot(ctx.lesson, p).me.support.status).toBe("acknowledged");
    applyTeacherAction(ctx.lesson, { type: "resolveSupport", participantId: p.id });
    expect(p.support.status).toBe("none");
  });

  it("[T08] Änderungen lösen Echtzeit-Ereignisse aus (Grundlage der SSE-Streams)", () => {
    const events: string[] = [];
    const off = onLessonEvent((e) => events.push(`${e.type}:${e.scope}`));
    const { participant: p } = join(ctx.room, ctx.lesson.joinCode);
    applyStudentAction(ctx.lesson, p, { type: "requestSupport", supportType: "verstaendnis", note: "" });
    applyTeacherAction(ctx.lesson, { type: "ackSupport", participantId: p.id });
    applyTeacherAction(ctx.lesson, { type: "broadcast", text: "Noch 10 Minuten" });
    off();
    expect(events).toEqual(["changed:teacher", "changed:teacher", `changed:${p.id}`, "changed:all"]);
  });

  it("[T10] Reflexion abschließen – nur die Zusammenfassung wird übertragen", () => {
    const { participant: p } = join(ctx.room, ctx.lesson.joinCode);
    applyStudentAction(ctx.lesson, p, { type: "completeReflection", goalAchieved: "teilweise", wantsSupportNext: true });
    const snap = toTeacherSnapshot(ctx.room, ctx.lesson).lesson!;
    expect(snap.participants[0].status).toBe("reflexion-abgeschlossen");
    expect(snap.participants[0].reflection).toEqual({ done: true, wantsSupportNext: true });
    // Zielerreichung nur aggregiert, nicht pro Codename
    expect(JSON.stringify(snap.participants[0])).not.toContain("teilweise");
    expect(snap.goalAchievedCounts).toEqual({ ja: 0, teilweise: 1, nein: 0 });
  });

  it("Lehrkraft-Nachricht ohne Historie: nur die letzte existiert", () => {
    const { participant: p } = join(ctx.room, ctx.lesson.joinCode);
    applyTeacherAction(ctx.lesson, { type: "message", participantId: p.id, text: "Erste" });
    applyTeacherAction(ctx.lesson, { type: "message", participantId: p.id, text: "Zweite" });
    expect(p.teacherMessage?.text).toBe("Zweite");
    applyStudentAction(ctx.lesson, p, { type: "dismissTeacherMessage" });
    expect(p.teacherMessage).toBeNull();
  });
});

describe("Datenminimierung", () => {
  it("[T15] die Lehrkraft sieht keine Wenn-dann-Pläne, Strategien, Konzentration ohne Opt-in oder Tokens", () => {
    const ctx = setup();
    const { participant: p, token } = join(ctx.room, ctx.lesson.joinCode);
    applyStudentAction(ctx.lesson, p, {
      type: "setGoal",
      goal: { category: "verstehen", text: "Fotosynthese erklären", criterion: "", plannedMinutes: null, concentration: 2, shareConcentration: false },
    });
    applyStudentAction(ctx.lesson, p, { type: "setPlan", steps: [{ text: "Lesen" }], ifThen: [{ when: "GEHEIM-WENN", then: "GEHEIM-DANN" }], strategyIds: ["feynman"], confirm: true });
    const json = JSON.stringify(toTeacherSnapshot(ctx.room, ctx.lesson));
    for (const secret of ["GEHEIM-WENN", "GEHEIM-DANN", "feynman", token, p.tokenHash]) expect(json).not.toContain(secret);
    expect(toTeacherSnapshot(ctx.room, ctx.lesson).lesson!.participants[0].concentration).toBeNull();
    applyStudentAction(ctx.lesson, p, { type: "setShareConcentration", share: true });
    expect(toTeacherSnapshot(ctx.room, ctx.lesson).lesson!.participants[0].concentration).toBe(2);
  });

  it("[T15] der Schüler-Snapshot enthält keine Daten anderer Teilnehmender und keinen Beitrittscode", () => {
    const ctx = setup();
    const a = join(ctx.room, ctx.lesson.joinCode);
    const b = join(ctx.room, ctx.lesson.joinCode);
    const json = JSON.stringify(toStudentSnapshot(ctx.lesson, a.participant));
    expect(json).not.toContain(b.participant.codename);
    expect(json).not.toContain(ctx.lesson.joinCode);
    expect(json).not.toContain(a.participant.tokenHash);
  });
});

describe("Lebenszyklus und Löschkonzept", () => {
  it("[T04][T11] Zurücksetzen löscht alle Schülerdaten und erzeugt neue Codes", () => {
    const ctx = setup();
    const a = join(ctx.room, ctx.lesson.joinCode);
    const oldCode = ctx.lesson.joinCode;
    const oldName = a.participant.codename;
    const fresh = resetLesson(ctx.room, ctx.teacher, T0 + 10 * MIN);
    expect(fresh.id).not.toBe(ctx.lesson.id);
    expect(fresh.participants.size).toBe(0);
    expect(getParticipantByToken(a.token, T0 + 10 * MIN)).toBeNull();
    expect(runtime().participantIndex.size).toBe(0);
    expect(JSON.stringify(toTeacherSnapshot(ctx.room, fresh))).not.toContain(oldName);
    // neuer Code (Kollision mit altem Code ist durch avoid-Liste nicht ausgeschlossen, aber unwahrscheinlich → prüfen wir über die Stunde)
    expect(() => joinLesson(ctx.room, oldCode === fresh.joinCode ? "x" : oldCode, T0 + 11 * MIN)).toThrow();
    // Codenamen werden in der neuen Stunde neu ausgelost
    const b = joinLesson(ctx.room, fresh.joinCode, T0 + 11 * MIN);
    expect(b.token).not.toBe(a.token);
  });

  it("[T20] nach Stundenende + Nachlauf werden alle Daten automatisch gelöscht", () => {
    const ctx = setup();
    const a = join(ctx.room, ctx.lesson.joinCode);
    expect(getParticipantByToken(a.token, T0 + 56 * MIN)).not.toBeNull(); // Nachlauf: Reflexion darf noch beendet werden
    maintainAll(T0 + 65 * MIN);
    expect(runtime().lessonsByRoom.size).toBe(0);
    expect(runtime().participantIndex.size).toBe(0);
    expect(getParticipantByToken(a.token, T0 + 65 * MIN)).toBeNull();
  });

  it("[T20] „Stunde beenden“ löscht sofort; „Stunde verlassen“ löscht die eigenen Daten", () => {
    const ctx = setup();
    const a = join(ctx.room, ctx.lesson.joinCode);
    const b = join(ctx.room, ctx.lesson.joinCode);
    expect(leaveLesson(a.token)).toBe(true);
    expect(ctx.lesson.participants.has(a.participant.id)).toBe(false);
    expect(endLesson(ctx.room.id, "test", T0 + 2 * MIN)).toBe(true);
    expect(getParticipantByToken(b.token)).toBeNull();
    expect(runtime().participantIndex.size).toBe(0);
  });

  it("[T20] Schülerdaten werden nie auf Datenträger geschrieben", async () => {
    const fs = await import("node:fs");
    const path = await import("node:path");
    const ctx = setup();
    const { participant: p } = join(ctx.room, ctx.lesson.joinCode);
    applyStudentAction(ctx.lesson, p, { type: "setGoal", goal: { category: "eigenes", text: "UNVERWECHSELBARES-ZIEL", criterion: "", plannedMinutes: null, concentration: null, shareConcentration: false } });
    const dir = process.env.DATA_DIR!;
    const all = fs.readdirSync(dir).map((f) => fs.readFileSync(path.join(dir, f), "utf8")).join("\n");
    expect(all).not.toContain("UNVERWECHSELBARES-ZIEL");
    expect(all).not.toContain(p.codename);
  });

  it("es kann pro Raum nur eine Stunde gleichzeitig laufen", () => {
    const ctx = setup();
    expect(() => startLesson(ctx.room, ctx.teacher, T0 + MIN)).toThrow(/läuft bereits/);
  });
});
