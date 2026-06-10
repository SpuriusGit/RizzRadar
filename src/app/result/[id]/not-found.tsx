import Link from "next/link";
import { SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ResultNotFound() {
  return (
    <div className="container flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
      <SearchX className="h-10 w-10 text-muted-foreground" />
      <h1 className="text-2xl font-bold">Analysis not found</h1>
      <p className="max-w-md text-muted-foreground">
        This analysis doesn&apos;t exist or doesn&apos;t belong to your
        account.
      </p>
      <Button asChild>
        <Link href="/analyze">Analyze a chat</Link>
      </Button>
    </div>
  );
}
