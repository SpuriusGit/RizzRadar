import { createClient } from "@/lib/supabase/server";
import { analyzeChat } from "@/lib/openai";
import { analyzeLimiter } from "@/lib/rate-limit";
import { analyzeChatSchema } from "@/lib/validators";
import { FREE_ANALYSES_LIMIT } from "@/lib/constants";
import { apiError, apiOk } from "@/lib/api";

export const maxDuration = 60;

/**
 * POST /api/analyze-chat
 *
 * Input: { platform, goal, chatText, imageUrl? }
 * `imageUrl` is the storage path returned by /api/extract-chat (screenshot
 * flow); its presence determines input_type.
 *
 * Returns: { id: string, analysis: AnalysisResult }
 */
export async function POST(request: Request) {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return apiError("unauthorized", "Sign in to analyze a conversation.");
    }

    if (!analyzeLimiter.check(`analyze:${user.id}`).allowed) {
      return apiError(
        "rate_limited",
        "Too many requests. Please wait a minute and try again."
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = analyzeChatSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(
        "validation_error",
        parsed.error.issues[0]?.message ?? "Invalid request."
      );
    }

    const { platform, goal, chatText, imageUrl } = parsed.data;

    // Screenshot paths live under the user's own folder; reject anything else
    // early (storage RLS would also block reads, this is defense in depth).
    if (imageUrl && !imageUrl.startsWith(`${user.id}/`)) {
      return apiError("validation_error", "Invalid screenshot reference.");
    }

    // Free plan limit. TODO(stripe): when subscriptions land, read the plan
    // from the Stripe-synced subscription status instead of profiles.plan.
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("plan, free_analyses_used")
      .eq("id", user.id)
      .single();

    if (profileError || !profile) {
      console.error("analyze-chat profile error:", profileError);
      return apiError(
        "database_error",
        "Could not load your profile. Please try again."
      );
    }

    if (
      profile.plan === "free" &&
      profile.free_analyses_used >= FREE_ANALYSES_LIMIT
    ) {
      return apiError(
        "free_limit_reached",
        "You've used all 3 free analyses. Upgrade to Pro for unlimited insights."
      );
    }

    let analysis;
    try {
      analysis = await analyzeChat(platform, goal, chatText);
    } catch (error) {
      console.error("analyze-chat OpenAI error:", error);
      return apiError(
        "openai_error",
        "The AI couldn't analyze this conversation. Please try again in a moment."
      );
    }

    const { data: saved, error: insertError } = await supabase
      .from("analyses")
      .insert({
        user_id: user.id,
        platform,
        goal,
        input_type: imageUrl ? "screenshot" : "text",
        image_url: imageUrl ?? null,
        extracted_text: chatText,
        analysis_json: analysis,
      })
      .select("id")
      .single();

    if (insertError || !saved) {
      console.error("analyze-chat insert error:", insertError);
      return apiError(
        "database_error",
        "Analysis succeeded but saving failed. Please try again."
      );
    }

    // Count the free analysis only after everything succeeded.
    if (profile.plan === "free") {
      const { error: updateError } = await supabase
        .from("profiles")
        .update({ free_analyses_used: profile.free_analyses_used + 1 })
        .eq("id", user.id);
      if (updateError) {
        console.error("free_analyses_used update error:", updateError);
      }
    }

    return apiOk({ id: saved.id, analysis });
  } catch (error) {
    console.error("analyze-chat error:", error);
    return apiError("internal_error", "Something went wrong. Please try again.");
  }
}
