import { format } from "date-fns";
import { Pencil, Trash2, CalendarDays } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import type { Quiz } from "@/lib/types";

interface QuizCardProps {
  quiz: Quiz;
  onEdit: (quiz: Quiz) => void;
  onDelete: (id: number) => void;
}

export function QuizCard({ quiz, onEdit, onDelete }: QuizCardProps) {
  return (
    <Card className="flex flex-col animate-fade-in hover:shadow-md transition-shadow">
      <CardHeader className="pb-2">
        <CardTitle className="text-base leading-snug">{quiz.title}</CardTitle>
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <CalendarDays className="h-3 w-3" />
          <span>{format(new Date(quiz.created_at), "MMM d, yyyy")}</span>
        </div>
      </CardHeader>

      <CardContent className="flex-1">
        <CardDescription className="text-sm leading-relaxed line-clamp-3">
          {quiz.description}
        </CardDescription>
      </CardContent>

      <CardFooter className="gap-2 pt-2">
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5"
          onClick={() => onEdit(quiz)}
        >
          <Pencil className="h-3.5 w-3.5" />
          Edit
        </Button>

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="outline" size="sm" className="gap-1.5 text-destructive hover:text-destructive">
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete "{quiz.title}"?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. The quiz will be permanently removed.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                onClick={() => onDelete(quiz.id)}
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardFooter>
    </Card>
  );
}
