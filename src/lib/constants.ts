export const APP_NAME = "RizzRadar";

export const PLATFORMS = [
  "Tinder",
  "Bumble",
  "Instagram",
  "Telegram",
  "WhatsApp",
  "Other",
] as const;

export const GOALS = [
  { value: "interest", label: "Understand if they are interested" },
  { value: "improve_reply", label: "Improve my reply" },
  { value: "ask_out", label: "Ask them out" },
  { value: "revive", label: "Recover a dry conversation" },
  { value: "red_flags", label: "Spot red flags" },
] as const;

export const GOAL_LABELS: Record<string, string> = Object.fromEntries(
  GOALS.map((g) => [g.value, g.label])
);

export const FREE_ANALYSES_LIMIT = 3;

export const SCREENSHOT_BUCKET = "chat-screenshots";

export const ACCEPTED_IMAGE_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
] as const;

export const MAX_IMAGE_SIZE_BYTES = 8 * 1024 * 1024; // 8MB

export const MAX_CHAT_TEXT_LENGTH = 12_000;
