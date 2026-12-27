"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export default function CopyLink({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(url);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {
          // Clipboard blocked: the link is visible to copy by hand.
        }
      }}
      className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border border-stc-border px-4 text-sm font-medium text-stc-accent transition-colors duration-200 hover:border-stc-royal whitespace-nowrap"
    >
      {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}
