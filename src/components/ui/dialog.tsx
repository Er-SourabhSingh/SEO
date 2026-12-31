"use client";
import * as D from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { Button } from "./button";

export function Dialog({ open, onClose, title, description, children }: { open: boolean; onClose: () => void; title: string; description?: string; children: React.ReactNode }) {
  return (
    <D.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <D.Portal>
        <D.Overlay className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm" />
        <D.Content {...(!description && { "aria-describedby": undefined })} className="fixed top-1/2 left-1/2 z-50 max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-line bg-surface p-6 shadow-2xl">
          <D.Title className="pr-10 text-lg font-semibold">{title}</D.Title>
          {description && <D.Description className="mt-1 text-sm text-soft">{description}</D.Description>}
          <div className="mt-5">{children}</div>
          <D.Close asChild><Button variant="ghost" size="icon" className="absolute top-4 right-4" aria-label="Close"><X /></Button></D.Close>
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}

export function ConfirmDelete({ open, name, busy, onCancel, onConfirm }: { open: boolean; name: string; busy: boolean; onCancel: () => void; onConfirm: () => void }) {
  return (
    <Dialog open={open} onClose={onCancel} title="Delete this item?" description={`"${name}" will be permanently deleted.`}>
      <div className="flex justify-end gap-3">
        <Button onClick={onCancel}>Cancel</Button>
        <Button variant="danger" loading={busy} onClick={onConfirm}>Delete</Button>
      </div>
    </Dialog>
  );
}
