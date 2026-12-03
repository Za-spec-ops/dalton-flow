import { requireTeacherPage } from "@/server/auth";
import { getTeacherById, listRoomsForTeacher } from "@/server/persistent-store";
import { PageTitle } from "@/components/ui";
import { RoomManager } from "@/components/teacher/room-manager";

export default async function RaeumePage() {
  const teacher = await requireTeacherPage();
  const rooms = listRoomsForTeacher(teacher.id).map((r) => ({
    id: r.id,
    publicId: r.publicId,
    name: r.name,
    isOwner: r.ownerId === teacher.id,
    owner: getTeacherById(r.ownerId)?.displayName ?? "–",
    members: r.memberIds.map((id) => ({ id, name: getTeacherById(id)?.displayName ?? "(gelöscht)", username: getTeacherById(id)?.username ?? "" })),
  }));
  return (
    <div>
      <PageTitle eyebrow="Raumverwaltung" title="Räume" lead="Jeder Raum hat einen festen, öffentlichen QR-Code zum Aushängen. Nur du (und von dir eingetragene Kolleg:innen) können Stunden darin starten und sehen." />
      <RoomManager rooms={rooms} />
    </div>
  );
}
