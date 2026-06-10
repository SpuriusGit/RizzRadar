import { z } from "zod";
import {
  ACCEPTED_IMAGE_TYPES,
  GOALS,
  MAX_CHAT_TEXT_LENGTH,
  MAX_IMAGE_SIZE_BYTES,
  PLATFORMS,
} from "@/lib/constants";

// ---------------------------------------------------------------------------
// Uploaded files (POST /api/extract-chat, multipart form-data)
// ---------------------------------------------------------------------------

export const imageFileSchema = z
  .custom<File>((value) => value instanceof File, {
    message: "Attach a screenshot as the 'image' form field.",
  })
  .refine((file) => ACCEPTED_IMAGE_TYPES.includes(file.type as never), {
    message: "Only PNG, JPG, JPEG, or WebP images are supported.",
  })
  .refine((file) => file.size > 0 && file.size <= MAX_IMAGE_SIZE_BYTES, {
    message: "Image must be between 1 byte and 8MB.",
  });

// ---------------------------------------------------------------------------
// POST /api/analyze-chat
// ---------------------------------------------------------------------------

export const analyzeChatSchema = z.object({
  platform: z.enum(PLATFORMS),
  goal: z.enum(GOALS.map((g) => g.value) as [string, ...string[]]),
  chatText: z
    .string()
    .trim()
    .min(20, "The conversation is too short to analyze (min 20 characters).")
    .max(MAX_CHAT_TEXT_LENGTH, "The conversation is too long."),
  // Storage path inside the private chat-screenshots bucket
  // (e.g. "<user-id>/1712345678.png"). Present only for screenshot inputs.
  imageUrl: z.string().max(500).optional(),
});

export type AnalyzeChatInput = z.infer<typeof analyzeChatSchema>;

// ---------------------------------------------------------------------------
// OpenAI analysis response
// ---------------------------------------------------------------------------

export const suggestedReplySchema = z.object({
  type: z.enum(["Safe", "Playful", "Direct"]),
  text: z.string(),
  why: z.string(),
});

export const analysisResultSchema = z.object({
  interestLevel: z.enum(["Low", "Medium", "High"]),
  confidenceScore: z.number().min(0).max(100),
  conversationVibe: z.string(),
  whoInvestsMore: z.string(),
  summary: z.string(),
  whatUserDoesWell: z.array(z.string()),
  mistakesOrWeakPoints: z.array(z.string()),
  redFlags: z.array(z.string()),
  bestNextMove: z.string(),
  suggestedReplies: z.array(suggestedReplySchema).length(3),
  safetyNote: z.string(),
});
