import type { Metadata } from "next";
import { StudentProvider } from "@/components/student/student-provider";
import { StudentShell } from "@/components/student/student-shell";

export const metadata: Metadata = { title: "Meine Daltonstunde" };

export default function LernenLayout({ children }: { children: React.ReactNode }) {
  return (
    <StudentProvider>
      <StudentShell>{children}</StudentShell>
    </StudentProvider>
  );
}
