"use client";

import { useEffect, useState } from "react";
import { Loader2, MessageCircleHeart } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import { buildWhatsAppMessage, buildWhatsAppUrl, sanitizeNumber } from "@/lib/whatsapp";
import type { Restaurant } from "@/types/restaurant";

interface Props {
  restaurant: Restaurant | null;
  onOpenChange: (open: boolean) => void;
}

export function MessageModal({ restaurant, onOpenChange }: Props) {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [errors, setErrors] = useState<{ name?: string; message?: string }>({});
  const [sending, setSending] = useState(false);
  const [fallbackUrl, setFallbackUrl] = useState<string | null>(null);

  useEffect(() => {
    if (restaurant) {
      setErrors({});
      setFallbackUrl(null);
    }
  }, [restaurant]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!restaurant || sending) return;
    const next: typeof errors = {};
    if (name.trim().length < 2) next.name = "Please enter your name.";
    if (message.trim().length < 3) next.message = "Write me a little message first 💗";
    setErrors(next);
    if (Object.keys(next).length) return;

    setSending(true);
    try {
      const res = await fetch("/api/message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          message,
          website,
          restaurantName: restaurant.name,
          address: restaurant.address,
          mapsUrl: restaurant.mapsUrl,
        }),
      });
      if (res.ok) {
        toast.success("Sent with love 💗", { description: "Your message flew straight to my heart 🌸" });
        setMessage("");
        onOpenChange(false);
        return;
      }
      if (res.status === 429) {
        toast.error("Slow down, love 💗 Please try again in a few minutes.");
        return;
      }
    } catch {
      /* network problem: use the WhatsApp fallback below */
    } finally {
      setSending(false);
    }

    // Automatic delivery wasn't possible: let her send it through WhatsApp herself.
    const number = sanitizeNumber(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER);
    if (number) setFallbackUrl(buildWhatsAppUrl(number, buildWhatsAppMessage(restaurant, name, message)));
    else toast.error("Oops, that didn't go through. Please try again in a moment.");
  }

  return (
    <Dialog open={!!restaurant} onOpenChange={onOpenChange}>
      <DialogContent>
        <div className="mb-4 flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-pinka-soft text-pinka-hot">
            <MessageCircleHeart className="h-5 w-5" />
          </span>
          <div className="pr-6">
            <DialogTitle className="font-heading text-lg font-semibold text-pinka-charcoal">Send a message 💗</DialogTitle>
            <DialogDescription className="text-sm text-pinka-gray">About {restaurant?.name}</DialogDescription>
          </div>
        </div>

        <form onSubmit={submit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="pinka-name" className="mb-1.5 block text-sm font-medium text-pinka-charcoal">Your name</label>
            <Input id="pinka-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Juan Dela Cruz" aria-invalid={!!errors.name} autoComplete="name" maxLength={80} />
            {errors.name && <p className="mt-1 text-xs text-pinka-deep">{errors.name}</p>}
          </div>
          <div>
            <label htmlFor="pinka-msg" className="mb-1.5 block text-sm font-medium text-pinka-charcoal">Your message</label>
            <Textarea id="pinka-msg" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Can we eat here tonight? 🌸" aria-invalid={!!errors.message} maxLength={1000} />
            {errors.message && <p className="mt-1 text-xs text-pinka-deep">{errors.message}</p>}
          </div>
          {/* Honeypot: hidden from people, filled by bots */}
          <input type="text" tabIndex={-1} autoComplete="off" aria-hidden value={website} onChange={(e) => setWebsite(e.target.value)} className="absolute -left-[9999px] h-0 w-0 opacity-0" />

          <p className="rounded-2xl bg-pinka-soft px-4 py-3 text-xs text-pinka-deep">
            The restaurant name, address, and Google Maps link are added automatically.
          </p>

          {fallbackUrl ? (
            <div className="space-y-2 rounded-2xl border border-pinka-rose/30 bg-white p-4 text-center">
              <p className="text-sm text-pinka-charcoal">It couldn't send by itself this time. Tap below and press Send in WhatsApp 💗</p>
              <Button asChild size="lg" className="w-full">
                <a
                  href={fallbackUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    toast.success("Almost there 💗", { description: "Just press Send in WhatsApp and it's on its way to me." });
                    onOpenChange(false);
                  }}
                >
                  Open WhatsApp
                </a>
              </Button>
            </div>
          ) : (
            <Button type="submit" size="lg" className="w-full" disabled={sending}>
              {sending ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending…</> : "Send with love 💗"}
            </Button>
          )}
        </form>
      </DialogContent>
    </Dialog>
  );
}