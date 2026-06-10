import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Plus } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { AnalysisReport } from "@/components/result/analysis-report";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { analysisResultSchema } from "@/lib/validators";
import { GOAL_LABELS, SCREENSHOT_BUCKET } from "@/lib/constants";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "Analysis result — RizzRadar" };

export default async function ResultPage({
  params,
}: {
  params: { id: string };
}) {
  await requireUser();

  const supabase = createClient();
  // RLS guarantees users can only read their own analyses.
  const { data: record, error } = await supabase
    .from("analyses")
    .select("*")
    .eq("id", params.id)
    .single();

  if (error || !record) {
    notFound();
  }

  const parsed = analysisResultSchema.safeParse(record.analysis_json);
  if (!parsed.success) {
    notFound();
  }

  // The bucket is private — render the screenshot via a short-lived signed
  // URL. Storage RLS only lets the user sign paths in their own folder.
  let screenshotUrl: string | null = null;
  if (record.image_url) {
    const { data: signed } = await supabase.storage
      .from(SCREENSHOT_BUCKET)
      .createSignedUrl(record.image_url, 600);
    screenshotUrl = signed?.signedUrl ?? null;
  }

  return (
    <div className="container max-w-4xl py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Button variant="ghost" size="sm" asChild className="-ml-2 mb-2">
            <Link href="/history">
              <ArrowLeft className="h-4 w-4" /> History
            </Link>
          </Button>
          <h1 className="text-3xl font-bold tracking-tight">Your analysis</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <Badge variant="outline">{record.platform}</Badge>
            <Badge variant="outline">
              {GOAL_LABELS[record.goal] ?? record.goal}
            </Badge>
            <span>{formatDate(record.created_at)}</span>
          </div>
        </div>
        <Button asChild>
          <Link href="/analyze">
            <Plus className="h-4 w-4" /> New analysis
          </Link>
        </Button>
      </div>

      <AnalysisReport analysis={parsed.data} />

      {screenshotUrl && (
        <details className="mt-6 rounded-xl border bg-card p-4">
          <summary className="cursor-pointer text-sm font-medium">
            Original screenshot
          </summary>
          {/* eslint-disable-next-line @next/next/no-img-element -- signed URL expires; skip the image optimizer cache */}
          <img
            src={screenshotUrl}
            alt="Analyzed chat screenshot"
            className="mx-auto mt-4 max-h-[480px] rounded-lg border object-contain"
          />
        </details>
      )}
    </div>
  );
}
