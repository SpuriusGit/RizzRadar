import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { InterestLevel } from "@/types/analysis";

export interface AnalysisListRow {
  id: string;
  platform: string;
  goal: string;
  created_at: string;
  analysis_json: { interestLevel?: InterestLevel } | null;
}

/**
 * Lists the current user's analyses, newest first. RLS scopes the query to
 * the user behind the provided client — no explicit user_id filter needed.
 */
export function listAnalyses(supabase: SupabaseClient, limit = 50) {
  return supabase
    .from("analyses")
    .select("id, platform, goal, created_at, analysis_json")
    .order("created_at", { ascending: false })
    .limit(limit)
    .returns<AnalysisListRow[]>();
}
