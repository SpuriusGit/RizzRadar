import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { AnalyzeForm } from "@/components/analyze/analyze-form";
import { Badge } from "@/components/ui/badge";
import { FREE_ANALYSES_LIMIT } from "@/lib/constants";

export const metadata = { title: "Analyze a chat — RizzRadar" };

export default async function AnalyzePage() {
  const user = await requireUser();

  const supabase = createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("plan, free_analyses_used")
    .eq("id", user.id)
    .single();

  const remaining =
    profile && profile.plan === "free"
      ? Math.max(0, FREE_ANALYSES_LIMIT - profile.free_analyses_used)
      : null;

  return (
    <div className="container max-w-2xl py-10">
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Analyze a chat</h1>
          <p className="mt-1 text-muted-foreground">
            Upload a screenshot or paste the conversation. We&apos;ll read the
            vibe and suggest your next move.
          </p>
        </div>
        {remaining !== null && (
          <Badge variant="secondary" className="shrink-0">
            {remaining} free left
          </Badge>
        )}
      </div>

      <AnalyzeForm />
    </div>
  );
}
