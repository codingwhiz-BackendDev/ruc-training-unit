"use client";

import { type MouseEvent, type ReactNode, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";

type DirectoryDialogProps = {
  open: boolean;
  title: string;
  description: string;
  onClose: () => void;
  children?: ReactNode;
};

export function DirectoryDialog({
  open,
  title,
  description,
  onClose,
  children,
}: DirectoryDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  function closeDialog() {
    dialogRef.current?.close();
  }

  function handleBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) closeDialog();
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={handleBackdropClick}
      onSubmit={closeDialog}
      aria-labelledby="directory-dialog-title"
      className="w-[calc(100%-2rem)] max-w-xl rounded-xl border border-border bg-background p-0 text-foreground shadow-xl backdrop:bg-foreground/40"
    >
      <div className="space-y-6 p-6">
        <header className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2 id="directory-dialog-title" className="text-xl font-semibold">
              {title}
            </h2>
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>
          <Button type="button" variant="ghost" size="sm" onClick={closeDialog}>
            Close
          </Button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
