import Link from "next/link";
import { ChevronRight, Inbox } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { listAnalyses } from "@/lib/analyses";
import { GOAL_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import type { InterestLevel } from "@/types/analysis";

export const metadata = { title: "History — RizzRadar" };

const INTEREST_VARIANTS: Record<InterestLevel, "destructive" | "warning" | "success"> = {
  Low: "destructive",
  Medium: "warning",
  High: "success",
};

export default async function HistoryPage() {
  await requireUser();

  const supabase = createClient();
  const { data: analyses, error } = await listAnalyses(supabase);

  return (
    <div className="container max-w-3xl py-10">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">History</h1>
          <p className="mt-1 text-muted-foreground">
            Your previous chat analyses.
          </p>
        </div>
        <Button asChild>
          <Link href="/analyze">New analysis</Link>
        </Button>
      </div>

      {error && (
        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            Could not load your history. Please refresh the page.
          </CardContent>
        </Card>
      )}

      {!error && (!analyses || analyses.length === 0) && (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-14 text-center">
            <Inbox className="h-10 w-10 text-muted-foreground" />
            <p className="font-medium">No analyses yet</p>
            <p className="max-w-sm text-sm text-muted-foreground">
              Upload a chat screenshot or paste a conversation to get your
              first vibe report.
            </p>
            <Button asChild className="mt-2">
              <Link href="/analyze">Analyze a chat</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {!error && analyses && analyses.length > 0 && (
        <div className="space-y-3">
          {analyses.map((item) => {
            const interest = item.analysis_json?.interestLevel;
            return (
              <Link key={item.id} href={`/result/${item.id}`} className="block">
                <Card className="transition-colors hover:bg-muted/40">
                  <CardContent className="flex items-center justify-between gap-4 p-4">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="outline">{item.platform}</Badge>
                        {interest && (
                          <Badge variant={INTEREST_VARIANTS[interest]}>
                            {interest} interest
                          </Badge>
                        )}
                      </div>
                      <p className="mt-2 truncate text-sm text-muted-foreground">
                        {GOAL_LABELS[item.goal] ?? item.goal} ·{" "}
                        {formatDate(item.created_at)}
                      </p>
                    </div>
                    <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" />
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
