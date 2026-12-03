/** Wird einmal beim Start des Next.js-Servers ausgeführt. */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { ensureBootstrapAdmin } = await import("./server/bootstrap");
  await ensureBootstrapAdmin();
  const { ensureSweeper } = await import("./server/lessons");
  ensureSweeper();
}
