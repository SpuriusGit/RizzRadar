"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, Mail, Radar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";

type Mode = "signin" | "signup" | "magic";

// Usernames without "@" (e.g. the seeded "admin" account) alias to this
// local domain — sign-in convenience only; signup still requires a real email.
const USERNAME_ALIAS_DOMAIN = "rizzradar.local";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/analyze";

  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    const supabase = createClient();
    const appUrl =
      process.env.NEXT_PUBLIC_APP_URL || window.location.origin;

    try {
      if (mode === "magic") {
        const { error } = await supabase.auth.signInWithOtp({
          email,
          options: {
            emailRedirectTo: `${appUrl}/auth/callback?next=${encodeURIComponent(next)}`,
          },
        });
        if (error) throw error;
        setMessage("Check your email for a magic link to sign in.");
      } else if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${appUrl}/auth/callback?next=${encodeURIComponent(next)}`,
          },
        });
        if (error) throw error;
        setMessage(
          "Account created. Check your email to confirm your address, then sign in."
        );
      } else {
        const loginEmail = email.includes("@")
          ? email
          : `${email.trim()}@${USERNAME_ALIAS_DOMAIN}`;
        const { error } = await supabase.auth.signInWithPassword({
          email: loginEmail,
          password,
        });
        if (error) throw error;
        router.push(next);
        router.refresh();
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong. Try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container flex min-h-[70vh] items-center justify-center py-10">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <Radar className="mx-auto mb-2 h-8 w-8 text-primary" />
          <CardTitle className="text-xl">
            {mode === "signup" ? "Create your account" : "Welcome back"}
          </CardTitle>
          <CardDescription>
            {mode === "magic"
              ? "We'll email you a magic link — no password needed."
              : "Analyze dating chats and get better reply ideas."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">
                {mode === "signin" ? "Email or username" : "Email"}
              </Label>
              <Input
                id="email"
                // Sign-in accepts a bare username (aliased to a local
                // domain), so native email validation only applies elsewhere.
                type={mode === "signin" ? "text" : "email"}
                placeholder={
                  mode === "signin" ? "you@example.com or admin" : "you@example.com"
                }
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>

            {mode !== "magic" && (
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  autoComplete={
                    mode === "signup" ? "new-password" : "current-password"
                  }
                />
              </div>
            )}

            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            {message && (
              <Alert>
                <AlertDescription>{message}</AlertDescription>
              </Alert>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : mode === "magic" ? (
                <>
                  <Mail className="h-4 w-4" /> Send magic link
                </>
              ) : mode === "signup" ? (
                "Sign up"
              ) : (
                "Sign in"
              )}
            </Button>
          </form>

          <div className="mt-4 space-y-2 text-center text-sm text-muted-foreground">
            {mode !== "magic" && (
              <button
                type="button"
                className="block w-full hover:text-foreground"
                onClick={() => setMode("magic")}
              >
                Use a magic link instead
              </button>
            )}
            {mode !== "signin" && (
              <button
                type="button"
                className="block w-full hover:text-foreground"
                onClick={() => setMode("signin")}
              >
                Sign in with password
              </button>
            )}
            {mode !== "signup" && (
              <button
                type="button"
                className="block w-full hover:text-foreground"
                onClick={() => setMode("signup")}
              >
                New here? Create an account
              </button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
