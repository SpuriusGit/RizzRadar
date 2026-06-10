import Link from "next/link";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-primary/10 via-background to-background" />
      <div className="container flex flex-col items-center gap-6 py-20 text-center sm:py-28">
        <Badge variant="secondary" className="gap-1">
          <Sparkles className="h-3 w-3" />
          AI dating chat analyzer
        </Badge>
        <h1 className="max-w-3xl bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent sm:text-6xl">
          Understand the vibe before you reply.
        </h1>
        <p className="max-w-2xl text-lg text-muted-foreground">
          Upload a dating chat screenshot or paste a conversation. Get AI
          feedback, interest signals, and better reply ideas.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button size="lg" asChild>
            <Link href="/analyze">Analyze a chat</Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/pricing">View pricing</Link>
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">
          Respectful suggestions. No manipulation. No cringe.
        </p>
      </div>
    </section>
  );
}
