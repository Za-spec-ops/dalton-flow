import QRCode from "qrcode";
import { config } from "./config";

/** Öffentliche Einstiegs-URL eines Raums (nicht geheim, enthält keine Schülerdaten). */
export function roomEntryUrl(publicId: string): string {
  return `${config().publicBaseUrl}/r/${publicId}`;
}

/** QR-Code als SVG – serverseitig erzeugt, ohne externe Dienste. */
export async function qrSvg(text: string): Promise<string> {
  return QRCode.toString(text, { type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark: "#343B52", light: "#FFFFFF" } });
}
