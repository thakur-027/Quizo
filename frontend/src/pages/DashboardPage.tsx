import { useState } from "react";
import { Plus, Search, BookOpen, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardHeader, CardContent, CardFooter } from "@/components/ui/card";
import { Navbar } from "@/components/Navbar";
import { QuizCard } from "@/components/QuizCard";
import { QuizForm } from "@/components/QuizForm";
import { useAuth } from "@/lib/auth-context";
import { useQuizzes } from "@/hooks/use-quizzes";
import { toast } from "@/hooks/use-toast";
import type { Quiz } from "@/lib/types";

/** Placeholder card shown while quizzes are loading */
function QuizSkeleton() {
  return (
    <Card className="flex flex-col">
      <CardHeader className="pb-2 space-y-2">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/3" />
      </CardHeader>
      <CardContent className="flex-1 space-y-2">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-5/6" />
        <Skeleton className="h-3 w-4/6" />
      </CardContent>
      <CardFooter className="gap-2 pt-2">
        <Skeleton className="h-8 w-16" />
        <Skeleton className="h-8 w-20" />
      </CardFooter>
    </Card>
  );
}

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export function DashboardPage() {
  const { teacher } = useAuth();
  const {
    quizzes,
    fetchState,
    fetchQuizzes,
    createQuiz,
    updateQuiz,
    deleteQuiz,
    extractError,
  } = useQuizzes();

  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingQuiz, setEditingQuiz] = useState<Quiz | null>(null);

  // ── Handlers ──────────────────────────────────────────────────
  const openCreate = () => { setEditingQuiz(null); setFormOpen(true); };
  const openEdit   = (quiz: Quiz) => { setEditingQuiz(quiz); setFormOpen(true); };

  const handleSubmit = async (title: string, description: string) => {
    try {
      if (editingQuiz) {
        await updateQuiz(editingQuiz.id, title, description);
      } else {
        await createQuiz(title, description);
      }
      setFormOpen(false);
    } catch (err) {
      toast({
        title: "Error",
        description: extractError(err, editingQuiz ? "Could not update quiz." : "Could not create quiz."),
        variant: "destructive",
      });
      throw err; // keep the form open
    }
  };

  // ── Derived ───────────────────────────────────────────────────
  const filtered = quizzes.filter(
    (q) =>
      q.title.toLowerCase().includes(search.toLowerCase()) ||
      q.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">

        {/* ── Page header ──────────────────────────────────────── */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-2xl font-bold tracking-tight">
                {greeting()}, {teacher?.username}
              </h2>
              {fetchState === "idle" && quizzes.length > 0 && (
                <Badge variant="secondary" className="text-xs">
                  {quizzes.length} quiz{quizzes.length !== 1 ? "zes" : ""}
                </Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground">
              {fetchState === "idle" && quizzes.length === 0
                ? "You haven't created any quizzes yet — create your first one!"
                : "Manage your quizzes from here."}
            </p>
          </div>

          <Button onClick={openCreate} className="gap-2 self-start shrink-0">
            <Plus className="h-4 w-4" />
            New quiz
          </Button>
        </div>

        {/* ── Search (only when quizzes exist) ─────────────────── */}
        {fetchState === "idle" && quizzes.length > 0 && (
          <div className="relative mb-6 max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search quizzes…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        )}

        {/* ── Skeleton loading grid ─────────────────────────────── */}
        {fetchState === "loading" && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <QuizSkeleton key={i} />
            ))}
          </div>
        )}

        {/* ── Error state ──────────────────────────────────────── */}
        {fetchState === "error" && (
          <div className="flex flex-col items-center gap-4 rounded-xl border border-destructive/20 bg-destructive/5 py-20 text-center">
            <AlertCircle className="h-10 w-10 text-destructive/60" />
            <div>
              <p className="font-semibold">Failed to load quizzes</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Check your connection and try again.
              </p>
            </div>
            <Button variant="outline" onClick={fetchQuizzes}>
              Try again
            </Button>
          </div>
        )}

        {/* ── Empty library ─────────────────────────────────────── */}
        {fetchState === "idle" && quizzes.length === 0 && (
          <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed py-24 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-accent">
              <BookOpen className="h-8 w-8 text-accent-foreground" />
            </div>
            <div>
              <p className="font-semibold">No quizzes yet</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Create your first quiz to get started.
              </p>
            </div>
            <Button onClick={openCreate} className="mt-2 gap-2">
              <Plus className="h-4 w-4" />
              Create quiz
            </Button>
          </div>
        )}

        {/* ── No search results ─────────────────────────────────── */}
        {fetchState === "idle" && quizzes.length > 0 && filtered.length === 0 && (
          <div className="py-16 text-center">
            <p className="text-muted-foreground">
              No quizzes match{" "}
              <span className="font-medium text-foreground">"{search}"</span>.
            </p>
            <button
              className="mt-2 text-sm text-primary underline-offset-4 hover:underline"
              onClick={() => setSearch("")}
            >
              Clear search
            </button>
          </div>
        )}

        {/* ── Quiz grid ─────────────────────────────────────────── */}
        {fetchState === "idle" && filtered.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((quiz) => (
              <QuizCard
                key={quiz.id}
                quiz={quiz}
                onEdit={openEdit}
                onDelete={deleteQuiz}
              />
            ))}
          </div>
        )}
      </main>

      {/* ── Create / Edit dialog ──────────────────────────────────── */}
      <QuizForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSubmit}
        quiz={editingQuiz}
      />
    </div>
  );
}
