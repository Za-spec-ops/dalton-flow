import type { Metadata } from "next";
import Image from "next/image";
import { requireRoomPage } from "@/server/auth";
import { qrSvg, roomEntryUrl } from "@/server/qr";
import { SEGMENTS } from "@/lib/compass";
import { SegmentIcon } from "@/components/compass/icons";
import { PrintButton } from "@/components/print-button";

export const metadata: Metadata = { title: "QR-Plakat" };
export const dynamic = "force-dynamic";

/** Druckbares A4-Plakat mit dauerhaftem Raum-QR-Code (öffentliche, nicht geheime Raumkennung). */
export default async function Plakat({ params }: { params: Promise<{ roomId: string }> }) {
  const { roomId } = await params;
  const { room } = await requireRoomPage(roomId);
  const url = roomEntryUrl(room.publicId);
  const svg = await qrSvg(url);
  return (
    <main className="mx-auto max-w-[210mm] bg-white p-8 print:p-0">
      <div className="no-print mb-6 flex items-center justify-between gap-3 rounded-xl bg-navy-50 p-4 text-sm text-navy">
        <span>Tipp: Auf A4 drucken und gut sichtbar im Raum aushängen. Der Code bleibt gültig, bis du die QR-Kennung erneuerst.</span>
        <PrintButton />
      </div>
      <div className="flex items-center justify-between">
        <Image src="/logo-dalton-gymnasium-alsdorf.png" alt="Dalton-Gymnasium Alsdorf" width={262} height={129} className="h-16 w-auto" />
        <p className="text-right text-sm font-semibold text-muted">{room.name}</p>
      </div>
      <h1 className="mt-8 text-center text-5xl font-extrabold tracking-tight text-navy">DALTON FLOW</h1>
      <p className="mt-1 text-center text-xl font-semibold text-navy-600">Mein Lernen. Mein Ziel. Mein Weg.</p>
      <div className="mx-auto mt-8 w-[95mm] rounded-3xl border-4 border-gold p-4" role="img" aria-label={`QR-Code: ${url}`} dangerouslySetInnerHTML={{ __html: svg }} />
      <ol className="mx-auto mt-6 max-w-md space-y-2 text-lg text-navy">
        <li>
          <strong>1.</strong> QR-Code scannen
        </li>
        <li>
          <strong>2.</strong> Beitrittscode von der Tafel eingeben
        </li>
        <li>
          <strong>3.</strong> Mit dem Dalton-Kompass loslegen
        </li>
      </ol>
      <p className="mt-4 text-center text-sm text-muted">
        Ohne QR: <strong className="text-navy">{url.replace(/^https?:\/\//, "")}</strong> · Raumcode <strong className="tracking-wider text-navy">{room.publicId}</strong>
      </p>
      <div className="mt-8 grid grid-cols-4 gap-2">
        {SEGMENTS.map((s) => (
          <div key={s.id} className="rounded-xl p-3 text-center" style={{ background: s.color.tint, color: s.color.strong }}>
            <SegmentIcon id={s.id} className="mx-auto h-6 w-6" />
            <p className="mt-1 text-sm font-bold">{s.title}</p>
            <p className="text-xs text-navy">{s.question}</p>
          </div>
        ))}
      </div>
      <p className="mt-6 text-center text-xs text-muted">Kein Konto, kein Name: Du bekommst einen zufälligen Codenamen. Alle Daten werden am Ende der Stunde gelöscht.</p>
    </main>
  );
}
