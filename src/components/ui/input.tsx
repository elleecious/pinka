import * as React from "react";
import { cn } from "@/lib/utils";

const field =
  "w-full rounded-2xl border border-pinka-rose/30 bg-white px-4 py-3 text-sm text-pinka-charcoal placeholder:text-pinka-gray focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pinka-rose";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(({ className, ...p }, ref) => (
  <input ref={ref} className={cn(field, className)} {...p} />
));
Input.displayName = "Input";

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(({ className, ...p }, ref) => (
  <textarea ref={ref} className={cn(field, "min-h-[110px] resize-y", className)} {...p} />
));
Textarea.displayName = "Textarea";
