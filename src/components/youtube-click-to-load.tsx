"use client";

import { useState } from "react";
import { Play } from "lucide-react";

// A YouTube video that loads only when the visitor presses play, in YouTube's privacy-enhanced mode
// (youtube-nocookie.com), so nothing is sent to YouTube just by opening the page.
export default function YouTubeClickToLoad({ embedUrl, title }: { embedUrl: string; title: string }) {
  const [loaded, setLoaded] = useState(false);

  if (loaded) {
    return (
      <iframe
        src={`${embedUrl}${embedUrl.includes("?") ? "&" : "?"}autoplay=1`}
        title={title}
        className="absolute inset-0 h-full w-full"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    );
  }

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-stc-deep p-6 text-center text-white">
      <button
        type="button"
        onClick={() => setLoaded(true)}
        className="inline-flex min-h-12 items-center gap-2 rounded-full bg-stc-cyan px-6 font-semibold text-stc-deep transition-colors hover:bg-white whitespace-nowrap"
      >
        <Play aria-hidden="true" className="size-5" />
        Play video: {title}
      </button>
      <p className="max-w-sm text-sm text-white/80">The video is hosted on YouTube. It loads when you press play, and YouTube&apos;s own privacy policy then applies.</p>
    </div>
  );
}
