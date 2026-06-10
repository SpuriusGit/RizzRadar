import Link from "next/link";
import { Button } from "@/components/ui/button";

export function PricingTeaser() {
  return (
    <section className="border-t py-16">
      <div className="container flex flex-col items-center gap-4 text-center">
        <h2 className="text-3xl font-bold tracking-tight">
          Start free. 3 analyses on us.
        </h2>
        <p className="max-w-xl text-muted-foreground">
          Try RizzRadar with 3 free analyses. Upgrade to Pro for $9.99/month
          when you&apos;re ready for unlimited insights.
        </p>
        <div className="flex gap-3">
          <Button size="lg" asChild>
            <Link href="/analyze">Analyze a chat</Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/pricing">View pricing</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
