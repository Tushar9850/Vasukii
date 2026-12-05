import React, { useState } from "react";

export function Leaf({ className = "" }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M32 58V30" /><path d="M32 34C32 22 22 14 10 14c0 12 8 20 22 20Z" /><path d="M32 28c0-12 10-20 22-20 0 12-8 20-22 20Z" />
    </svg>
  );
}

// Image that degrades to a calm tinted panel if the file is missing or the link breaks.
export default function SmartImg({ src, alt = "", className = "", tone = "#e4ebe1", dark = false }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const bad = !src || failedSrc === src;
  if (bad)
    return (
      <div className={"flex items-center justify-center " + className} style={{ background: dark ? "linear-gradient(160deg,#2c4733,#18281D)" : tone }} role={alt ? "img" : undefined} aria-label={alt || undefined}>
        <Leaf className={"h-1/4 w-1/4 " + (dark ? "text-white/25" : "text-[#233829]/25")} />
      </div>
    );
  return <img src={src} alt={alt} loading="lazy" onError={() => setFailedSrc(src)} className={className} />;
}
