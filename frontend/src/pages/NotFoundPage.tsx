import { useNavigate } from "react-router-dom";
import { BookOpen, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 px-4 text-center">
      {/* Illustration */}
      <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-accent">
        <BookOpen className="h-10 w-10 text-accent-foreground" />
      </div>

      {/* Copy */}
      <div className="space-y-2">
        <p className="text-5xl font-bold tracking-tight text-primary">404</p>
        <h1 className="text-xl font-semibold">Page not found</h1>
        <p className="max-w-sm text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
      </div>

      <Button onClick={() => navigate("/dashboard")} className="gap-2">
        <ArrowLeft className="h-4 w-4" />
        Back to dashboard
      </Button>
    </div>
  );
}
