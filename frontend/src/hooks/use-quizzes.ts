import { useState, useCallback, useEffect } from "react";
import axios from "axios";
import api from "@/lib/api";
import { toast } from "@/hooks/use-toast";
import type { Quiz } from "@/lib/types";

type FetchState = "idle" | "loading" | "error";

/**
 * Encapsulates all quiz data-fetching and mutation logic.
 * The Dashboard page imports this hook instead of calling api directly.
 */
export function useQuizzes() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [fetchState, setFetchState] = useState<FetchState>("loading");

  // ── Fetch ──────────────────────────────────────────────────────
  const fetchQuizzes = useCallback(async () => {
    setFetchState("loading");
    try {
      const res = await api.get<Quiz[]>("/quizzes");
      setQuizzes(res.data);
      setFetchState("idle");
    } catch {
      setFetchState("error");
    }
  }, []);

  useEffect(() => {
    fetchQuizzes();
  }, [fetchQuizzes]);

  // ── Create ─────────────────────────────────────────────────────
  const createQuiz = async (title: string, description: string) => {
    const res = await api.post<Quiz>("/quizzes", { title, description });
    setQuizzes((prev) => [res.data, ...prev]);
    toast({ title: "Quiz created!" });
  };

  // ── Update ─────────────────────────────────────────────────────
  const updateQuiz = async (id: number, title: string, description: string) => {
    const res = await api.put<Quiz>(`/quizzes/${id}`, { title, description });
    setQuizzes((prev) => prev.map((q) => (q.id === id ? res.data : q)));
    toast({ title: "Quiz updated!" });
  };

  // ── Delete ─────────────────────────────────────────────────────
  const deleteQuiz = async (id: number) => {
    try {
      await api.delete(`/quizzes/${id}`);
      setQuizzes((prev) => prev.filter((q) => q.id !== id));
      toast({ title: "Quiz deleted." });
    } catch {
      toast({
        title: "Error",
        description: "Could not delete quiz.",
        variant: "destructive",
      });
    }
  };

  // ── Error helper ───────────────────────────────────────────────
  const extractError = (err: unknown, fallback: string): string =>
    axios.isAxiosError(err) ? (err.response?.data?.error ?? fallback) : fallback;

  return {
    quizzes,
    fetchState,
    fetchQuizzes,
    createQuiz,
    updateQuiz,
    deleteQuiz,
    extractError,
  };
}
