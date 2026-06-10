import { ShieldCheck, HeartHandshake, Ban } from "lucide-react";

const points = [
  {
    icon: ShieldCheck,
    title: "Safety-first communication",
    description:
      "If a chat shows rejection or discomfort, RizzRadar tells you to respect boundaries — not push harder.",
  },
  {
    icon: HeartHandshake,
    title: "A coach, not a manipulator",
    description:
      "Suggestions are honest, respectful, and consent-aware. No scripts, no pressure tactics, no games.",
  },
  {
    icon: Ban,
    title: "Hard lines",
    description:
      "We refuse to analyze chats involving minors in unsafe contexts, threats, coercion, or abuse — and point to help instead.",
  },
];

export function SafetySection() {
  return (
    <section className="container py-16">
      <h2 className="mb-10 text-center text-3xl font-bold tracking-tight">
        Built to keep things respectful
      </h2>
      <div className="grid gap-8 sm:grid-cols-3">
        {points.map((point) => (
          <div key={point.title} className="text-center">
            <point.icon className="mx-auto mb-3 h-8 w-8 text-primary" />
            <h3 className="mb-2 font-semibold">{point.title}</h3>
            <p className="text-sm text-muted-foreground">{point.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
