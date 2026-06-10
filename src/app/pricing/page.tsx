import Link from "next/link";
import { Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata = { title: "Pricing — RizzRadar" };

const FREE_FEATURES = [
  "3 chat analyses",
  "Screenshot OCR extraction",
  "Full vibe report",
  "3 suggested replies per analysis",
];

const PRO_FEATURES = [
  "Unlimited chat analyses",
  "Screenshot OCR extraction",
  "Full vibe report",
  "3 suggested replies per analysis",
  "Priority processing",
];

export default function PricingPage() {
  return (
    <div className="container max-w-4xl py-16">
      <div className="mb-12 text-center">
        <h1 className="text-4xl font-bold tracking-tight">Pricing</h1>
        <p className="mt-3 text-muted-foreground">
          Start free. Upgrade when you want unlimited insights.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Free</CardTitle>
            <CardDescription>Try the vibe check.</CardDescription>
            <p className="pt-2 text-3xl font-bold">
              $0
              <span className="text-base font-normal text-muted-foreground">
                {" "}
                forever
              </span>
            </p>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              {FREE_FEATURES.map((feature) => (
                <li key={feature} className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500" />
                  {feature}
                </li>
              ))}
            </ul>
          </CardContent>
          <CardFooter>
            <Button variant="outline" className="w-full" asChild>
              <Link href="/analyze">Get started</Link>
            </Button>
          </CardFooter>
        </Card>

        <Card className="relative border-primary shadow-lg">
          <Badge className="absolute -top-3 left-1/2 -translate-x-1/2">
            Most popular
          </Badge>
          <CardHeader>
            <CardTitle>Pro</CardTitle>
            <CardDescription>For the serious texter.</CardDescription>
            <p className="pt-2 text-3xl font-bold">
              $9.99
              <span className="text-base font-normal text-muted-foreground">
                /month
              </span>
            </p>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              {PRO_FEATURES.map((feature) => (
                <li key={feature} className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-500" />
                  {feature}
                </li>
              ))}
            </ul>
          </CardContent>
          <CardFooter>
            {/* TODO(stripe): replace with a Stripe Checkout session.
                1. Create a Stripe product + $9.99/mo price.
                2. POST /api/stripe/checkout → stripe.checkout.sessions.create
                3. Webhook /api/stripe/webhook → set profiles.plan = 'pro'. */}
            <Button className="w-full" disabled>
              Coming soon
            </Button>
          </CardFooter>
        </Card>
      </div>

      <p className="mt-8 text-center text-sm text-muted-foreground">
        Questions? Pro payments are coming soon — free analyses are live today.
      </p>
    </div>
  );
}
