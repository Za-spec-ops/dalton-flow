import type { Metadata } from "next";
import { JoinForm } from "@/components/student/join-form";

export const metadata: Metadata = { title: "Daltonstunde beitreten" };

/** Einstieg über den QR-Code im Raum. Die Raumkennung ist öffentlich und nicht geheim. */
export default async function RoomEntry({ params }: { params: Promise<{ roomId: string }> }) {
  const { roomId } = await params;
  const clean = roomId.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 20);
  return (
    <main id="main" className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-4 py-10">
      <JoinForm roomPublicId={clean} />
    </main>
  );
}
