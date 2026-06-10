import { createClient } from "@/lib/supabase/server";
import { listAnalyses } from "@/lib/analyses";
import { apiError, apiOk } from "@/lib/api";

// Reads auth cookies — never statically rendered.
export const dynamic = "force-dynamic";

/**
 * GET /api/history
 *
 * Returns the current user's analyses (newest first):
 * { analyses: [{ id, platform, goal, interestLevel, createdAt }] }
 */
export async function GET() {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return apiError("unauthorized", "Sign in to view your history.");
    }

    const { data, error } = await listAnalyses(supabase);

    if (error) {
      console.error("history error:", error);
      return apiError(
        "database_error",
        "Could not load your history. Please try again."
      );
    }

    return apiOk({
      analyses: (data ?? []).map((row) => ({
        id: row.id,
        platform: row.platform,
        goal: row.goal,
        interestLevel: row.analysis_json?.interestLevel ?? null,
        createdAt: row.created_at,
      })),
    });
  } catch (error) {
    console.error("history error:", error);
    return apiError("internal_error", "Something went wrong. Please try again.");
  }
}
