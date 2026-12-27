import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export type Question = { title: string; text: string; yes: string; act: () => void };

/** Asks before a step that cannot be undone. */
export function ConfirmDialog({
  question,
  onClose,
}: {
  question: Question | null;
  onClose: () => void;
}) {
  return (
    <AlertDialog
      open={question !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <AlertDialogContent className="booking-dialog">
        <AlertDialogTitle>{question?.title}</AlertDialogTitle>
        <AlertDialogDescription>{question?.text}</AlertDialogDescription>
        <div className="booking-actions">
          <AlertDialogAction className="btn" onClick={question?.act}>
            {question?.yes}
          </AlertDialogAction>
          <AlertDialogCancel className="btn btn-outline">Go back</AlertDialogCancel>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
