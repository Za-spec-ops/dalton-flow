"use client";
import { Printer } from "lucide-react";
import { Button } from "@/components/ui";

export function PrintButton({ label = "Drucken" }: { label?: string }) {
  return (
    <Button onClick={() => window.print()} className="no-print">
      <Printer className="h-4 w-4" aria-hidden="true" /> {label}
    </Button>
  );
}
