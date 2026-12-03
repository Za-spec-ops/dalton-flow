import { requireRoomPage } from "@/server/auth";
import { getActiveLesson, toTeacherSnapshot } from "@/server/lessons";
import { TeacherDashboard } from "@/components/teacher/dashboard";

export default async function RoomPage({ params }: { params: Promise<{ roomId: string }> }) {
  const { roomId } = await params;
  const { room } = await requireRoomPage(roomId);
  return <TeacherDashboard roomId={room.id} initial={toTeacherSnapshot(room, getActiveLesson(room.id))} />;
}
