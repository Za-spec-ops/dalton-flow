import type { Metadata } from "next";
import { requireRoomPage } from "@/server/auth";
import { getActiveLesson, toTeacherSnapshot } from "@/server/lessons";
import { qrSvg, roomEntryUrl } from "@/server/qr";
import { BeamerView } from "@/components/teacher/beamer-view";

export const metadata: Metadata = { title: "Beamer-Ansicht" };
export const dynamic = "force-dynamic";

export default async function Beamer({ params }: { params: Promise<{ roomId: string }> }) {
  const { roomId } = await params;
  const { room } = await requireRoomPage(roomId);
  const url = roomEntryUrl(room.publicId);
  // Datenminimierung: Der Beamer zeigt keine Teilnehmerdaten.
  const snap = toTeacherSnapshot(room, getActiveLesson(room.id));
  if (snap.lesson) snap.lesson = { ...snap.lesson, participants: [] };
  return <BeamerView roomId={room.id} initial={snap} qr={await qrSvg(url)} url={url} />;
}
