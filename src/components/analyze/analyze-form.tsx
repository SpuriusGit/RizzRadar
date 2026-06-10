"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, ScanText, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { UploadDropzone } from "@/components/analyze/upload-dropzone";
import { GOALS, PLATFORMS } from "@/lib/constants";
import { cn } from "@/lib/utils";

type Mode = "screenshot" | "text";

/** Reads the typed error envelope returned by /api/* routes. */
function readApiError(data: unknown, fallback: string): string {
  if (
    data &&
    typeof data === "object" &&
    "error" in data &&
    data.error &&
    typeof data.error === "object" &&
    "message" in data.error &&
    typeof data.error.message === "string"
  ) {
    return data.error.message;
  }
  return fallback;
}

export function AnalyzeForm() {
  const router = useRouter();

  const [mode, setMode] = useState<Mode>("screenshot");
  const [platform, setPlatform] = useState<string>(PLATFORMS[0]);
  const [goal, setGoal] = useState<string>(GOALS[0].value);
  const [file, setFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [chatText, setChatText] = useState("");
  const [extracted, setExtracted] = useState(false);

  const [extracting, setExtracting] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paywall, setPaywall] = useState(false);

  async function handleExtract() {
    if (!file) return;
    setExtracting(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("image", file);

      const res = await fetch("/api/extract-chat", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          readApiError(data, "Extraction failed. Please try again.")
        );
      }

      setChatText(data.extractedText);
      setImageUrl(data.imageUrl);
      setExtracted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Extraction failed.");
    } finally {
      setExtracting(false);
    }
  }

  async function handleAnalyze() {
    setAnalyzing(true);
    setError(null);
    setPaywall(false);

    try {
      const res = await fetch("/api/analyze-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platform,
          goal,
          chatText,
          imageUrl: mode === "screenshot" ? imageUrl ?? undefined : undefined,
        }),
      });
      const data = await res.json();

      if (res.status === 402) {
        setPaywall(true);
        setAnalyzing(false);
        return;
      }
      if (!res.ok) {
        throw new Error(readApiError(data, "Analysis failed. Please try again."));
      }

      // Keep the loading state on success — we're navigating away.
      router.push(`/result/${data.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analysis failed.");
      setAnalyzing(false);
    }
  }

  const canExtract = !!file && !extracting && !analyzing;
  const canAnalyze = chatText.trim().length >= 20 && !analyzing && !extracting;

  return (
    <div className="space-y-6">
      {/* Mode switch */}
      <div className="grid grid-cols-2 gap-2 rounded-lg border p-1">
        {(
          [
            { value: "screenshot", label: "Upload screenshot" },
            { value: "text", label: "Paste chat text" },
          ] as const
        ).map((option) => (
          <button
            key={option.value}
            type="button"
            className={cn(
              "rounded-md px-3 py-2 text-sm font-medium transition-colors",
              mode === option.value
                ? "bg-primary text-primary-foreground"
                : "hover:bg-muted"
            )}
            onClick={() => {
              setMode(option.value);
              setError(null);
            }}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="platform">Platform</Label>
          <Select
            id="platform"
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
          >
            {PLATFORMS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="goal">Your goal</Label>
          <Select id="goal" value={goal} onChange={(e) => setGoal(e.target.value)}>
            {GOALS.map((g) => (
              <option key={g.value} value={g.value}>
                {g.label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {mode === "screenshot" && (
        <div className="space-y-3">
          <UploadDropzone
            file={file}
            onFileSelected={(selected) => {
              setFile(selected);
              setImageUrl(null);
              setExtracted(false);
              setChatText("");
              setError(null);
            }}
            onClear={() => {
              setFile(null);
              setImageUrl(null);
              setExtracted(false);
              setChatText("");
            }}
            onError={setError}
            disabled={extracting || analyzing}
          />
          {file && !extracted && (
            <Button
              type="button"
              variant="secondary"
              className="w-full"
              onClick={handleExtract}
              disabled={!canExtract}
            >
              {extracting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Reading
                  screenshot…
                </>
              ) : (
                <>
                  <ScanText className="h-4 w-4" /> Extract text
                </>
              )}
            </Button>
          )}
        </div>
      )}

      {(mode === "text" || extracted) && (
        <div className="space-y-2">
          <Label htmlFor="chat-text">
            {mode === "screenshot"
              ? "Extracted conversation (edit if needed)"
              : "Conversation"}
          </Label>
          <Textarea
            id="chat-text"
            value={chatText}
            onChange={(e) => setChatText(e.target.value)}
            placeholder={
              "Them: hey! loved your hiking photos\nYou: thanks! that was last summer in the Alps…"
            }
            rows={10}
            className="font-mono text-sm"
          />
          <p className="text-xs text-muted-foreground">
            Tip: label the speakers (You / Them) so the analysis knows who said
            what.
          </p>
        </div>
      )}

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {paywall && (
        <Card className="border-primary/50">
          <CardHeader>
            <CardTitle>You&apos;ve used your 3 free analyses</CardTitle>
            <CardDescription>
              Upgrade to Pro for unlimited analyses — $9.99/month.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/pricing">View pricing</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      <Button
        type="button"
        size="lg"
        className="w-full"
        onClick={handleAnalyze}
        disabled={!canAnalyze}
      >
        {analyzing ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Analyzing the vibe…
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" /> Analyze
          </>
        )}
      </Button>
    </div>
  );
}
