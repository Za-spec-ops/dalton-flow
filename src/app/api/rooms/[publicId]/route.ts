import type { NextRequest } from "next/server";
import { apiError, json } from "@/server/http";
import { getRoomByPublicId } from "@/server/persistent-store";
import { publicRoomStatus } from "@/server/lessons";

export const dynamic = "force-dynamic";

/** Öffentlicher Raumstatus für den QR-Einstieg. Gibt keine Codes oder Teilnehmerdaten preis. */
export async function GET(_req: NextRequest, ctx: { params: Promise<{ publicId: string }> }) {
  const { publicId } = await ctx.params;
  if (!/^[A-Za-z0-9]{4,20}$/.test(publicId)) return apiError(404, "Raum nicht gefunden.");
  const room = getRoomByPublicId(publicId);
  if (!room) return apiError(404, "Raum nicht gefunden.", "not-found");
  return json(publicRoomStatus(room));
}
