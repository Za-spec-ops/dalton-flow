/** Wird einmal beim Start des Next.js-Servers ausgeführt (nur Node.js-Laufzeit). */
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { onServerStart } = await import("./server/startup");
    await onServerStart();
  }
}
