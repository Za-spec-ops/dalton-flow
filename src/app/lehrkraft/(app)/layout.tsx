import type { Metadata } from "next";
import { requireTeacherPage } from "@/server/auth";
import { TeacherNav } from "@/components/teacher/teacher-nav";

export const metadata: Metadata = { title: "Lehrkraftbereich" };
export const dynamic = "force-dynamic";

export default async function TeacherLayout({ children }: { children: React.ReactNode }) {
  const t = await requireTeacherPage();
  return (
    <div className="min-h-dvh">
      <TeacherNav name={t.displayName} />
      <main id="main" className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {children}
      </main>
    </div>
  );
}
