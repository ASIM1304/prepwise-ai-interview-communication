"use client";
import { useEffect, useRef, useState } from "react";

interface GoogleId {
  initialize: (cfg: { client_id: string; callback: (r: { credential?: string }) => void; ux_mode?: string }) => void;
  renderButton: (el: HTMLElement, opts: Record<string, string | number>) => void;
}
declare global {
  interface Window {
    google?: { accounts: { id: GoogleId } };
  }
}

const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";
const SRC = "https://accounts.google.com/gsi/client";

function loadScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.id) return resolve();
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${SRC}"]`);
    const el = existing ?? Object.assign(document.createElement("script"), { src: SRC, async: true, defer: true });
    el.addEventListener("load", () => resolve());
    el.addEventListener("error", () => reject(new Error("Google script failed to load")));
    if (!existing) document.head.appendChild(el);
  });
}

/**
 * "Continue with Google" using Google Identity Services. The browser hands us
 * a signed ID token; the API verifies it, so no secret is needed here.
 */
export function GoogleButton({ onCredential, text = "continue_with", disabled }: { onCredential: (credential: string) => void; text?: "signin_with" | "signup_with" | "continue_with"; disabled?: boolean }) {
  const holder = useRef<HTMLDivElement>(null);
  const cb = useRef(onCredential);
  useEffect(() => {
    cb.current = onCredential; // keep the latest handler without re-initialising Google's button
  }, [onCredential]);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!CLIENT_ID || !holder.current) return;
    let cancelled = false;
    const el = holder.current;
    loadScript()
      .then(() => {
        if (cancelled || !window.google) return;
        window.google.accounts.id.initialize({ client_id: CLIENT_ID, callback: (r) => r.credential && cb.current(r.credential) });
        const draw = () => {
          el.innerHTML = "";
          const width = Math.min(400, Math.max(200, Math.round(el.clientWidth)));
          window.google!.accounts.id.renderButton(el, { type: "standard", theme: "outline", size: "large", text, shape: "pill", width, logo_alignment: "left" });
        };
        draw();
        const ro = new ResizeObserver(draw);
        ro.observe(el);
        (el as HTMLDivElement & { _ro?: ResizeObserver })._ro = ro;
      })
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
      (el as HTMLDivElement & { _ro?: ResizeObserver })._ro?.disconnect();
    };
  }, [text]);

  if (!CLIENT_ID) {
    if (process.env.NODE_ENV === "production") return null;
    return (
      <p className="rounded-lg border border-dashed border-border p-3 text-center text-xs text-muted-foreground">
        Google sign-in is hidden until <code>NEXT_PUBLIC_GOOGLE_CLIENT_ID</code> is set in <code>client/.env.local</code>.
      </p>
    );
  }
  if (failed) return <p className="text-center text-xs text-muted-foreground">Google sign-in could not load. Check your connection or use e-mail instead.</p>;
  return <div ref={holder} aria-label="Continue with Google" aria-disabled={disabled} className={`flex min-h-11 w-full justify-center ${disabled ? "pointer-events-none opacity-60" : ""}`} />;
}
