export type InterestLevel = "Low" | "Medium" | "High";

export type ReplyType = "Safe" | "Playful" | "Direct";

export interface SuggestedReply {
  type: ReplyType;
  text: string;
  why: string;
}

export interface AnalysisResult {
  interestLevel: InterestLevel;
  confidenceScore: number;
  conversationVibe: string;
  whoInvestsMore: string;
  summary: string;
  whatUserDoesWell: string[];
  mistakesOrWeakPoints: string[];
  redFlags: string[];
  bestNextMove: string;
  suggestedReplies: SuggestedReply[];
  safetyNote: string;
}

export interface AnalysisRecord {
  id: string;
  user_id: string;
  platform: string;
  goal: string;
  input_type: "text" | "screenshot";
  image_url: string | null;
  extracted_text: string | null;
  analysis_json: AnalysisResult;
  created_at: string;
}

export interface Profile {
  id: string;
  email: string | null;
  free_analyses_used: number;
  plan: string;
  created_at: string;
}
