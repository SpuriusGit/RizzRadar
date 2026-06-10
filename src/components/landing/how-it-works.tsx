import { Upload, ScanText, MessageSquareHeart } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const steps = [
  {
    icon: Upload,
    title: "1. Upload or paste",
    description:
      "Drop a screenshot from Tinder, Bumble, Instagram, Telegram, WhatsApp — or paste the chat text directly.",
  },
  {
    icon: ScanText,
    title: "2. AI reads the chat",
    description:
      "We extract the conversation, read the tone, and measure interest signals and who's investing more.",
  },
  {
    icon: MessageSquareHeart,
    title: "3. Get honest feedback",
    description:
      "A clear report with your strengths, weak points, red flags, the best next move, and 3 reply ideas.",
  },
];

export function HowItWorks() {
  return (
    <section className="container py-16">
      <h2 className="mb-10 text-center text-3xl font-bold tracking-tight">
        How it works
      </h2>
      <div className="grid gap-6 sm:grid-cols-3">
        {steps.map((step) => (
          <Card key={step.title}>
            <CardHeader>
              <step.icon className="mb-2 h-8 w-8 text-primary" />
              <CardTitle>{step.title}</CardTitle>
              <CardDescription>{step.description}</CardDescription>
            </CardHeader>
            <CardContent />
          </Card>
        ))}
      </div>
    </section>
  );
}
