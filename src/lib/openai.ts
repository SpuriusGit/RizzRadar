import "server-only";
import OpenAI from "openai";
import { analysisResultSchema } from "@/lib/validators";
import { GOAL_LABELS } from "@/lib/constants";
import type { AnalysisResult } from "@/types/analysis";

const MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";

function getOpenAI() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("Missing OPENAI_API_KEY");
  }
  return new OpenAI({ apiKey });
}

const OCR_PROMPT =
  "You are extracting text from a screenshot of a chat conversation. " +
  "Return only the conversation text in chronological order. " +
  "Preserve speaker turns. Do not explain anything. " +
  "If something is unclear write [unclear].";

export async function extractChatText(imageUrl: string): Promise<string> {
  const openai = getOpenAI();

  const response = await openai.chat.completions.create({
    model: MODEL,
    max_tokens: 2000,
    messages: [
      {
        role: "user",
        content: [
          { type: "text", text: OCR_PROMPT },
          { type: "image_url", image_url: { url: imageUrl, detail: "high" } },
        ],
      },
    ],
  });

  const text = response.choices[0]?.message?.content?.trim();
  if (!text) {
    throw new Error("Could not extract text from the image.");
  }
  return text;
}

const ANALYSIS_SYSTEM_PROMPT =
  "You are an AI communication coach for dating conversations. " +
  "Your job is to help users understand tone, interest, clarity, and respectful next steps. " +
  "You must not encourage manipulation, pressure, deception, harassment, stalking, or sexually explicit content. " +
  "If the other person clearly rejects the user or seems uncomfortable, recommend respecting boundaries. " +
  "If the conversation involves minors, sexual content with minors, threats, coercion, abuse, or stalking, " +
  "refuse unsafe parts and provide a safe alternative.";

function buildAnalysisUserPrompt(
  platform: string,
  goal: string,
  chatText: string
): string {
  const goalLabel = GOAL_LABELS[goal] ?? goal;

  return `Analyze this dating/chat conversation.

Platform: ${platform}
User goal: ${goalLabel}

Conversation:
${chatText}

Return valid JSON only with this exact schema:
{
  "interestLevel": "Low" | "Medium" | "High",
  "confidenceScore": number,
  "conversationVibe": string,
  "whoInvestsMore": string,
  "summary": string,
  "whatUserDoesWell": string[],
  "mistakesOrWeakPoints": string[],
  "redFlags": string[],
  "bestNextMove": string,
  "suggestedReplies": [
    { "type": "Safe", "text": string, "why": string },
    { "type": "Playful", "text": string, "why": string },
    { "type": "Direct", "text": string, "why": string }
  ],
  "safetyNote": string
}

Rules:
- confidenceScore is a number from 0 to 100.
- suggestedReplies must contain exactly 3 replies in the order Safe, Playful, Direct.
- Replies must be respectful, age-appropriate, and consent-aware. Never sexually explicit.
- If the chat shows clear rejection or discomfort, the bestNextMove and replies must focus on respecting boundaries.
- If the chat involves minors in any sexual context, threats, coercion, abuse, or stalking, do not provide flirting advice; use safetyNote and bestNextMove to advise stopping and using platform reporting tools or seeking help from trusted people.`;
}

async function requestAnalysis(
  openai: OpenAI,
  platform: string,
  goal: string,
  chatText: string
): Promise<string> {
  const response = await openai.chat.completions.create({
    model: MODEL,
    max_tokens: 2500,
    temperature: 0.7,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: ANALYSIS_SYSTEM_PROMPT },
      { role: "user", content: buildAnalysisUserPrompt(platform, goal, chatText) },
    ],
  });

  return response.choices[0]?.message?.content ?? "";
}

function tryParseAnalysis(raw: string): AnalysisResult | null {
  try {
    const parsed = analysisResultSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

/**
 * Runs the chat analysis. Retries once if the model returns JSON that does
 * not match the expected schema.
 */
export async function analyzeChat(
  platform: string,
  goal: string,
  chatText: string
): Promise<AnalysisResult> {
  const openai = getOpenAI();

  const first = await requestAnalysis(openai, platform, goal, chatText);
  const firstParsed = tryParseAnalysis(first);
  if (firstParsed) return firstParsed;

  const second = await requestAnalysis(openai, platform, goal, chatText);
  const secondParsed = tryParseAnalysis(second);
  if (secondParsed) return secondParsed;

  throw new Error(
    "The AI returned an unexpected response. Please try again in a moment."
  );
}
