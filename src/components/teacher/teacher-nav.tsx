"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutGrid, LogOut, Settings, Shield, DoorOpen } from "lucide-react";
import { Logo, cx } from "@/components/ui";

const ITEMS = [
  { href: "/lehrkraft", label: "Übersicht", icon: LayoutGrid, exact: true },
  { href: "/lehrkraft/raeume", label: "Räume", icon: DoorOpen },
  { href: "/lehrkraft/einstellungen", label: "Einstellungen", icon: Settings },
  { href: "/lehrkraft/datenschutz", label: "Datenschutz", icon: Shield },
];

export function TeacherNav({ name }: { name: string }) {
  const path = usePathname();
  const router = useRouter();
  return (
    <header className="border-b border-navy-100 bg-white no-print">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <Link href="/lehrkraft" aria-label="Lehrkraftbereich – Übersicht">
          <Logo />
        </Link>
        <nav aria-label="Lehrkraftbereich" className="order-3 flex w-full gap-1 overflow-x-auto sm:order-none sm:w-auto">
          {ITEMS.map((i) => {
            const active = i.exact ? path === i.href : path.startsWith(i.href);
            return (
              <Link key={i.href} href={i.href} aria-current={active ? "page" : undefined} className={cx("inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold", active ? "bg-navy text-white" : "text-navy hover:bg-navy-50")}>
                <i.icon className="h-4 w-4" aria-hidden="true" />
                {i.label}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-2 text-sm">
          <span className="hidden text-muted md:inline">{name}</span>
          <button
            onClick={async () => {
              await fetch("/api/auth/logout", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
              router.replace("/lehrkraft/login");
              router.refresh();
            }}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3 font-semibold text-navy hover:bg-navy-50"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" /> Abmelden
          </button>
        </div>
      </div>
    </header>
  );
}
