import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentTeacher } from "@/server/auth";
import { LoginForm } from "@/components/teacher/login-form";

export const metadata: Metadata = { title: "Lehrkraft-Login" };
export const dynamic = "force-dynamic";

export default async function Login() {
  if (await currentTeacher()) redirect("/lehrkraft");
  return (
    <main id="main" className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-4 py-10">
      <LoginForm />
    </main>
  );
}
