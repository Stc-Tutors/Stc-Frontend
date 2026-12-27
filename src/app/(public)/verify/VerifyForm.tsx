"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

// Type a certificate code (any spacing or case) and open its check page.
export default function VerifyForm({ initial = "" }: { initial?: string }) {
  const router = useRouter();
  const [code, setCode] = useState(initial);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const clean = code.trim();
        if (clean) router.push(`/verify/${encodeURIComponent(clean)}`);
      }}
      className="flex flex-wrap gap-3"
    >
      <label htmlFor="cert-code" className="sr-only">
        Certificate code
      </label>
      <input
        id="cert-code"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        placeholder="STC-XXXX-XXXX"
        autoComplete="off"
        className="min-h-12 flex-1 rounded-full border border-stc-border bg-white px-5 font-mono uppercase tracking-wider text-stc-ink"
      />
      <button
        type="submit"
        className="inline-flex min-h-12 items-center gap-2 rounded-full bg-stc-royal px-6 font-semibold text-white transition-colors duration-200 hover:bg-stc-royal-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stc-cyan whitespace-nowrap"
      >
        <Search className="size-4" aria-hidden="true" /> Check
      </button>
    </form>
  );
}
