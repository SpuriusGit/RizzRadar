import Link from "next/link";
import { History, Plus, Zap } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FREE_ANALYSES_LIMIT, GOAL_LABELS } from "@/lib/constants";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "Dashboard — RizzRadar" };

export default async function DashboardPage() {
  const user = await requireUser();
  const supabase = createClient();

  const [{ data: profile }, { data: recent }] = await Promise.all([
    supabase
      .from("profiles")
      .select("plan, free_analyses_used")
      .eq("id", user.id)
      .single(),
    supabase
      .from("analyses")
      .select("id, platform, goal, created_at")
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const isFree = !profile || profile.plan === "free";
  const used = profile?.free_analyses_used ?? 0;
  const remaining = Math.max(0, FREE_ANALYSES_LIMIT - used);

  return (
    <div className="container max-w-3xl py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-muted-foreground">{user.email}</p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Zap className="h-4 w-4 text-primary" /> Your plan
            </CardTitle>
            <CardDescription>
              {isFree ? "Free plan" : "Pro plan"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {isFree ? (
              <>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    Free analyses used
                  </span>
                  <span className="font-medium">
                    {Math.min(used, FREE_ANALYSES_LIMIT)}/{FREE_ANALYSES_LIMIT}
                  </span>
                </div>
                <Progress value={(used / FREE_ANALYSES_LIMIT) * 100} />
                <p className="text-sm text-muted-foreground">
                  {remaining > 0
                    ? `${remaining} free ${remaining === 1 ? "analysis" : "analyses"} left.`
                    : "You've used all free analyses."}
                </p>
                <Button variant="outline" size="sm" asChild>
                  <Link href="/pricing">Upgrade to Pro</Link>
                </Button>
              </>
            ) : (
              <Badge variant="success">Unlimited analyses</Badge>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Plus className="h-4 w-4 text-primary" /> Quick actions
            </CardTitle>
            <CardDescription>Jump back in.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <Button asChild>
              <Link href="/analyze">Analyze a chat</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/history">
                <History className="h-4 w-4" /> View history
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="text-base">Recent analyses</CardTitle>
        </CardHeader>
        <CardContent>
          {recent && recent.length > 0 ? (
            <ul className="divide-y">
              {recent.map((item) => (
                <li key={item.id}>
                  <Link
                    href={`/result/${item.id}`}
                    className="flex items-center justify-between py-3 text-sm hover:text-primary"
                  >
                    <span>
                      {item.platform} · {GOAL_LABELS[item.goal] ?? item.goal}
                    </span>
                    <span className="text-muted-foreground">
                      {formatDate(item.created_at)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-4 text-sm text-muted-foreground">
              No analyses yet. Run your first one to see it here.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
