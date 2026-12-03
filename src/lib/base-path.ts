/** Präfix für statische Veröffentlichung unter einem Unterpfad (z. B. GitHub Pages: /dalton-flow). */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
/** Nur für Ressourcen außerhalb von next/link (Bilder, rohe <a>-Attribute). */
export const withBase = (path: string) => (path.startsWith("/") ? `${BASE_PATH}${path}` : path);
