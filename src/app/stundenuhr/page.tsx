import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LOCAL_MODE } from "@/lib/mode";
import { LessonClock } from "@/components/local/lesson-clock";

export const metadata: Metadata = { title: "Stundenuhr" };

/** Nur in der statischen Version – die Serverversion hat dafür die Beamer-Ansicht der Lehrkraft. */
export default function Stundenuhr() {
  if (!LOCAL_MODE) notFound();
  return <LessonClock />;
}
