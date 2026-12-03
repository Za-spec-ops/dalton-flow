import Link from "next/link";
import Image from "next/image";
import { Logo } from "@/components/ui";
import { withBase } from "@/lib/base-path";
import { LOCAL_MODE } from "@/lib/mode";

export function SiteHeader() {
  return (
    <header className="border-b border-navy-100 bg-white/90 backdrop-blur no-print">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" aria-label="DALTON FLOW – Startseite">
          <Logo />
        </Link>
        <nav aria-label="Hauptnavigation" className="flex items-center gap-1 text-sm font-semibold">
          <Link href="/strategien" className="hidden rounded-lg px-3 py-2 text-navy hover:bg-navy-50 sm:inline-block">
            Strategien
          </Link>
          <Link href="/kompass" className="hidden rounded-lg px-3 py-2 text-navy hover:bg-navy-50 md:inline-block">
            Kompass
          </Link>
          <Link href="/info" className="hidden rounded-lg px-3 py-2 text-navy hover:bg-navy-50 md:inline-block">
            Über die App
          </Link>
          <Link href={LOCAL_MODE ? "/lernen" : "/beitreten"} className="rounded-lg bg-navy px-3 py-2 text-white hover:bg-navy-800">
            Zur Stunde
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-navy-100 bg-white no-print">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-4">
          <Image src={withBase("/logo-dalton-gymnasium-alsdorf.png")} alt="Dalton-Gymnasium Alsdorf" width={131} height={64} className="h-10 w-auto" />
          <p className="max-w-xs">„Nicht die App steuert dein Lernen. Der Dalton-Kompass hilft dir, dein Lernen selbst zu steuern.“</p>
        </div>
        <nav aria-label="Fußzeile" className="flex flex-wrap gap-x-5 gap-y-2 font-semibold text-navy">
          <Link href="/info">Über die App</Link>
          <Link href="/strategien">Lernstrategien</Link>
          <Link href="/training">Training</Link>
          <Link href="/kompass">Lernkarte</Link>
          <Link href="/datenschutz">Datenschutz</Link>
          {LOCAL_MODE ? <Link href="/stundenuhr">Stundenuhr</Link> : <Link href="/lehrkraft/login">Lehrkräfte</Link>}
        </nav>
      </div>
    </footer>
  );
}

export function PublicShell({ children, wide }: { children: React.ReactNode; wide?: boolean }) {
  return (
    <>
      <SiteHeader />
      <main id="main" className={`mx-auto px-4 py-8 sm:px-6 sm:py-10 ${wide ? "max-w-6xl" : "max-w-4xl"}`}>
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
