import {
  AlertTriangle,
  CheckCircle2,
  Compass,
  Flag,
  Heart,
  Scale,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ReplyCard } from "@/components/result/reply-card";
import type { AnalysisResult, InterestLevel } from "@/types/analysis";

const INTEREST_VARIANTS: Record<InterestLevel, "destructive" | "warning" | "success"> = {
  Low: "destructive",
  Medium: "warning",
  High: "success",
};

export function AnalysisReport({ analysis }: { analysis: AnalysisResult }) {
  return (
    <div className="space-y-6">
      {/* Headline metrics */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Heart className="h-5 w-5 text-primary" />
              Interest level
            </CardTitle>
            <Badge variant={INTEREST_VARIANTS[analysis.interestLevel]}>
              {analysis.interestLevel}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <div className="mb-1 flex justify-between text-sm">
              <span className="text-muted-foreground">Confidence</span>
              <span className="font-medium">
                {Math.round(analysis.confidenceScore)}/100
              </span>
            </div>
            <Progress value={analysis.confidenceScore} />
          </div>
          <p className="text-sm leading-relaxed">{analysis.summary}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border p-3">
              <p className="mb-1 text-xs font-medium uppercase text-muted-foreground">
                Conversation vibe
              </p>
              <p className="text-sm">{analysis.conversationVibe}</p>
            </div>
            <div className="rounded-lg border p-3">
              <p className="mb-1 flex items-center gap-1 text-xs font-medium uppercase text-muted-foreground">
                <Scale className="h-3 w-3" /> Who invests more
              </p>
              <p className="text-sm">{analysis.whoInvestsMore}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Strengths & weaknesses */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              What you&apos;re doing well
            </CardTitle>
          </CardHeader>
          <CardContent>
            {analysis.whatUserDoesWell.length > 0 ? (
              <ul className="space-y-2 text-sm">
                {analysis.whatUserDoesWell.map((item, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-emerald-500">•</span>
                    {item}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">
                Nothing stood out yet — keep the conversation going.
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <XCircle className="h-4 w-4 text-amber-500" />
              Weak points
            </CardTitle>
          </CardHeader>
          <CardContent>
            {analysis.mistakesOrWeakPoints.length > 0 ? (
              <ul className="space-y-2 text-sm">
                {analysis.mistakesOrWeakPoints.map((item, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-amber-500">•</span>
                    {item}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">
                No obvious mistakes spotted. Nice.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Red flags */}
      {analysis.redFlags.length > 0 && (
        <Alert variant="destructive">
          <Flag className="h-4 w-4" />
          <AlertTitle>Red flags</AlertTitle>
          <AlertDescription>
            <ul className="mt-1 space-y-1">
              {analysis.redFlags.map((flag, i) => (
                <li key={i}>• {flag}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}

      {/* Best next move */}
      <Card className="border-primary/40 bg-primary/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Compass className="h-4 w-4 text-primary" />
            Best next move
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm leading-relaxed">{analysis.bestNextMove}</p>
        </CardContent>
      </Card>

      {/* Suggested replies */}
      <div>
        <h2 className="mb-3 text-lg font-semibold">Suggested replies</h2>
        <CardDescription className="mb-4">
          Three tones, same respect. Pick the one that sounds like you.
        </CardDescription>
        <div className="grid gap-4 md:grid-cols-3">
          {analysis.suggestedReplies.map((reply) => (
            <ReplyCard key={reply.type} reply={reply} />
          ))}
        </div>
      </div>

      {/* Safety note */}
      {analysis.safetyNote && (
        <Alert variant="warning">
          <ShieldAlert className="h-4 w-4" />
          <AlertTitle>A note on safety</AlertTitle>
          <AlertDescription>{analysis.safetyNote}</AlertDescription>
        </Alert>
      )}

      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          RizzRadar is a communication coach, not a mind reader. Use your own
          judgment — and always respect the other person&apos;s boundaries.
        </AlertDescription>
      </Alert>
    </div>
  );
}
