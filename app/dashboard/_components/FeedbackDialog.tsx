"use client";

import { ORPCError } from "@orpc/client";
import { MessageSquareText, Send } from "lucide-react";
import { useState, type SubmitEvent } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { client } from "@/lib/orpc";
import { useMouseShake } from "./useMouseShake";

const maxLength = 2000;

export function FeedbackDialog() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  useMouseShake(!open, () => {
    setError("");
    setOpen(true);
  });

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (sending || !message.trim()) return;

    setSending(true);
    setError("");

    try {
      await client.feedbackRouter.send({
        message: message.trim(),
      });

      setOpen(false);
      setMessage("");

      toast.add({
        title: "Geri bildirimin gönderildi. Teşekkürler!",
        type: "success",
      });
    } catch (err) {
      setError(
        err instanceof ORPCError && err.code === "TOO_MANY_REQUESTS"
          ? "Gönderim sınırına ulaştın. Bir dakika sonra tekrar dene."
          : "Mesajın gönderilemedi. Lütfen tekrar dene.",
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!sending) setOpen(next);
      }}
    >
      <DialogContent
        showCloseButton={!sending}
        className="max-h-[90dvh] overflow-y-auto rounded-3xl sm:max-w-md"
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2.5">
            <MessageSquareText className="size-5 text-blurple" aria-hidden />
            Geri bildirim gönder
          </DialogTitle>

          <DialogDescription>
            Bir hata mı fark ettin? Önerini veya yaşadığın sorunu bu form aracılığıyla ekibe ilet.
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-4" onSubmit={submit}>
          <Textarea
            aria-label="Geri bildirim mesajı"
            placeholder="Neyi iyileştirebiliriz?"
            className="min-h-36 max-h-64 focus-visible:border-blurple focus-visible:ring-blurple/15"
            maxLength={maxLength}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            readOnly={sending}
            required
          />

          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}

          <DialogFooter className="flex-row items-center justify-between sm:justify-between">
            <span className="text-xs text-muted-foreground tabular-nums">
              {message.length} / {maxLength}
            </span>

            <Button type="submit" disabled={!message.trim() || sending}>
              <Send aria-hidden />
              {sending ? "Gönderiliyor…" : "Gönder"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
