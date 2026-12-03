import Link from "next/link";
import { ArrowRight, DoorOpen, Plus, Users } from "lucide-react";
import { requireTeacherPage } from "@/server/auth";
import { getActiveLesson } from "@/server/lessons";
import { listRoomsForTeacher } from "@/server/persistent-store";
import { getStage, formatMinutes } from "@/lib/phases";
import { SEGMENT_BY_ID } from "@/lib/compass";
import { Card, LinkButton, Notice, PageTitle } from "@/components/ui";

export default async function TeacherHome({ searchParams }: { searchParams: Promise<{ fehler?: string }> }) {
  const teacher = await requireTeacherPage();
  const { fehler } = await searchParams;
  const now = Date.now();
  const rooms = listRoomsForTeacher(teacher.id).map((r) => {
    const l = getActiveLesson(r.id, now);
    const stage = l ? getStage(now - l.startedAt, l.durationMs, l.reflectionForcedAtMs) : null;
    const help = l ? [...l.participants.values()].filter((p) => p.support.status === "requested").length : 0;
    return { room: r, lesson: l, stage, help };
  });
  rooms.sort((a, b) => Number(!!b.lesson) - Number(!!a.lesson) || a.room.name.localeCompare(b.room.name, "de"));

  return (
    <div>
      <PageTitle eyebrow={`Hallo, ${teacher.displayName}`} title="Meine Daltonräume" lead="Wähle einen Raum, um eine Daltonstunde zu starten oder die laufende Stunde zu begleiten." />
      {fehler === "raum" && <Notice tone="error" className="mb-4">Dieser Raum existiert nicht oder du bist dafür nicht berechtigt.</Notice>}
      {rooms.length === 0 ? (
        <Card className="text-center">
          <DoorOpen className="mx-auto h-10 w-10 text-navy" aria-hidden="true" />
          <h2 className="mt-3 text-xl font-bold text-navy">Noch keine Räume</h2>
          <p className="mt-1 text-muted">Lege deinen ersten Daltonraum an und drucke das QR-Plakat aus.</p>
          <LinkButton href="/lehrkraft/raeume" className="mt-4">
            <Plus className="h-4 w-4" aria-hidden="true" /> Raum anlegen
          </LinkButton>
        </Card>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rooms.map(({ room, lesson, stage, help }) => {
            const seg = stage && stage.stage !== "nachlauf" ? SEGMENT_BY_ID[stage.stage] : null;
            return (
              <li key={room.id}>
                <Link href={`/lehrkraft/raeume/${room.id}`} className="flex h-full flex-col rounded-2xl border border-navy-100 bg-white p-5 shadow-soft transition hover:border-navy-200" style={seg ? { borderTop: `4px solid ${seg.color.base}` } : undefined}>
                  <p className="text-lg font-bold text-navy">{room.name}</p>
                  <p className="text-xs tracking-wider text-muted">Raumcode {room.publicId}{room.ownerId !== teacher.id ? " · geteilt" : ""}</p>
                  {lesson && stage ? (
                    <div className="mt-3 space-y-1 text-sm">
                      <p className="font-semibold" style={{ color: seg?.color.strong }}>
                        ● Läuft: {seg ? seg.title : "Nachlauf"} {stage.stage !== "nachlauf" && `· noch ${formatMinutes(stage.remainingMs)}`}
                      </p>
                      <p className="flex items-center gap-1.5 text-navy">
                        <Users className="h-4 w-4" aria-hidden="true" /> {lesson.participants.size} Teilnehmende
                      </p>
                      {help > 0 && <p className="font-semibold text-danger">✋ {help} brauchen Unterstützung</p>}
                    </div>
                  ) : (
                    <p className="mt-3 text-sm text-muted">Keine laufende Stunde</p>
                  )}
                  <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-navy">
                    {lesson ? "Zum Dashboard" : "Stunde vorbereiten"} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
