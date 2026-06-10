"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { SuggestedReply } from "@/types/analysis";

const TYPE_VARIANTS: Record<SuggestedReply["type"], "secondary" | "success" | "default"> = {
  Safe: "secondary",
  Playful: "default",
  Direct: "success",
};

export function ReplyCard({ reply }: { reply: SuggestedReply }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(reply.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable (e.g. insecure context) — ignore.
    }
  }

  return (
    <Card>
      <CardContent className="space-y-3 p-4">
        <div className="flex items-center justify-between">
          <Badge variant={TYPE_VARIANTS[reply.type]}>{reply.type}</Badge>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCopy}
            aria-label={`Copy ${reply.type} reply`}
          >
            {copied ? (
              <>
                <Check className="h-4 w-4" /> Copied
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" /> Copy
              </>
            )}
          </Button>
        </div>
        <p className="text-sm font-medium leading-relaxed">
          &ldquo;{reply.text}&rdquo;
        </p>
        <p className="text-xs text-muted-foreground">{reply.why}</p>
      </CardContent>
    </Card>
  );
}
