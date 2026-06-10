import { createClient } from "@/lib/supabase/server";
import { extractChatText } from "@/lib/openai";
import { extractLimiter } from "@/lib/rate-limit";
import { imageFileSchema } from "@/lib/validators";
import { SCREENSHOT_BUCKET } from "@/lib/constants";
import { apiError, apiOk } from "@/lib/api";

export const maxDuration = 60;

const EXTENSION_BY_MIME: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
};

// Signed URL only needs to live long enough for OpenAI to fetch the image.
const SIGNED_URL_TTL_SECONDS = 120;

/**
 * POST /api/extract-chat  (multipart/form-data, field: "image")
 *
 * Uploads the screenshot to the private chat-screenshots bucket, signs a
 * short-lived URL, and asks the OpenAI vision model to transcribe the chat.
 *
 * Returns: { extractedText: string, imageUrl: string }
 * `imageUrl` is the storage *path* (never a public URL) — pass it on to
 * /api/analyze-chat so the analysis can reference the screenshot.
 */
export async function POST(request: Request) {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return apiError("unauthorized", "Sign in to extract a screenshot.");
    }

    if (!extractLimiter.check(`extract:${user.id}`).allowed) {
      return apiError(
        "rate_limited",
        "Too many requests. Please wait a minute and try again."
      );
    }

    const formData = await request.formData().catch(() => null);
    if (!formData) {
      return apiError(
        "validation_error",
        "Expected multipart/form-data with an 'image' field."
      );
    }

    const parsedFile = imageFileSchema.safeParse(formData.get("image"));
    if (!parsedFile.success) {
      return apiError(
        "validation_error",
        parsedFile.error.issues[0]?.message ?? "Invalid image file."
      );
    }
    const file = parsedFile.data;

    // Upload into the user's own folder. Storage RLS only allows paths
    // prefixed with the user's id, so this client cannot write elsewhere.
    const ext = EXTENSION_BY_MIME[file.type] ?? "png";
    const path = `${user.id}/${Date.now()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from(SCREENSHOT_BUCKET)
      .upload(path, file, { contentType: file.type });

    if (uploadError) {
      console.error("extract-chat upload error:", uploadError);
      return apiError(
        "storage_error",
        "Could not store the screenshot. Please try again."
      );
    }

    const { data: signed, error: signError } = await supabase.storage
      .from(SCREENSHOT_BUCKET)
      .createSignedUrl(path, SIGNED_URL_TTL_SECONDS);

    if (signError || !signed?.signedUrl) {
      console.error("extract-chat sign error:", signError);
      return apiError(
        "storage_error",
        "Could not prepare the screenshot for analysis. Please try again."
      );
    }

    let extractedText: string;
    try {
      extractedText = await extractChatText(signed.signedUrl);
    } catch (error) {
      console.error("extract-chat OpenAI error:", error);
      return apiError(
        "openai_error",
        "We couldn't read that screenshot. Please try again."
      );
    }

    return apiOk({ extractedText, imageUrl: path });
  } catch (error) {
    console.error("extract-chat error:", error);
    return apiError("internal_error", "Something went wrong. Please try again.");
  }
}
