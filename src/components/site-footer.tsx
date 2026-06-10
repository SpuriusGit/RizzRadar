import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t py-8">
      <div className="container flex flex-col items-center justify-between gap-4 text-sm text-muted-foreground sm:flex-row">
        <p>© {new Date().getFullYear()} RizzRadar. Respectful suggestions. No manipulation. No cringe.</p>
        <nav className="flex gap-4">
          <Link href="/pricing" className="hover:text-foreground">
            Pricing
          </Link>
          <Link href="/analyze" className="hover:text-foreground">
            Analyze
          </Link>
        </nav>
      </div>
    </footer>
  );
}
