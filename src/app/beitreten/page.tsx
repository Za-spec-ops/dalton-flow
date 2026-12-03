import type { Metadata } from "next";
import Link from "next/link";
import { JoinForm } from "@/components/student/join-form";

export const metadata: Metadata = { title: "Daltonstunde beitreten" };

export default function Beitreten() {
  return (
    <main id="main" className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-4 py-10">
      <JoinForm />
      <p className="mt-4 text-center text-sm text-muted">
        <Link href="/" className="underline">Zur Startseite</Link> · <Link href="/strategien" className="underline">Lernstrategien</Link>
      </p>
    </main>
  );
}
