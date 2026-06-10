import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function ExampleAnalysis() {
  return (
    <section className="border-y bg-muted/40 py-16">
      <div className="container grid items-center gap-10 lg:grid-cols-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">
            Get honest AI feedback on dating conversations.
          </h2>
          <p className="mt-4 text-muted-foreground">
            No raw AI dumps. You get a readable report: how interested they
            seem, what you&apos;re doing well, where you&apos;re losing them,
            and three reply ideas written in different tones.
          </p>
        </div>

        <Card className="shadow-lg">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Example analysis</CardTitle>
              <Badge variant="success">High interest</Badge>
            </div>
            <CardDescription>Tinder · Goal: Ask them out</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="mb-1 flex justify-between text-sm">
                <span className="text-muted-foreground">Confidence</span>
                <span className="font-medium">84/100</span>
              </div>
              <Progress value={84} />
            </div>
            <div className="space-y-2 text-sm">
              <p>
                <span className="font-medium">Vibe:</span> Playful and warm —
                they&apos;re matching your energy and asking questions back.
              </p>
              <p>
                <span className="font-medium">Best next move:</span> Suggest a
                concrete, low-pressure plan. They&apos;ve mentioned coffee
                twice — that&apos;s your opening.
              </p>
            </div>
            <div className="rounded-lg border bg-background p-3 text-sm">
              <Badge variant="secondary" className="mb-2">
                Playful reply
              </Badge>
              <p>
                “Okay, you can&apos;t mention that coffee place twice and not
                take me. Tuesday or Thursday?”
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
