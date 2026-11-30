"use client";
import { Card } from "@/components/ui/card";
import Link from "next/link";
import React, { useEffect, useState } from "react";

const BOARD = [
  { title: "Data Structures & Algorithms", sub: "Core concept", tags: ["Arrays", "Trees", "Graphs", "Complexity"], note: "Explain your approach, then defend the trade-offs." },
  { title: "Java, Python & C", sub: "Programming languages", tags: ["OOP", "Collections", "Pointers", "Memory"], note: "Language depth with follow-ups that adapt to you." },
  { title: "HTML & CSS", sub: "Web technologies", tags: ["Semantics", "Flexbox", "Responsive"], note: "From markup structure to layout decisions." },
  { title: "Oracle SQL & DBMS", sub: "Databases", tags: ["Joins", "Normalisation", "ACID", "Indexing"], note: "Queries, design and transactions, scored instantly." },
];

function Board() {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((n) => (n + 1) % BOARD.length), 5000);
    return () => clearInterval(t);
  }, []);
  const b = BOARD[i];
  return (
    <aside aria-live="polite" aria-label="Interview topics" className="rounded-2xl border-t-[6px] border-highlight bg-foreground/95 p-6 text-background shadow-xl dark:bg-card dark:text-foreground">
      <small className="font-semibold text-highlight">Practice topics</small>
      <h2 className="mt-2 text-2xl font-bold">{b.title}</h2>
      <p className="mt-1 text-sm opacity-80">{b.sub}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {b.tags.map((t) => (
          <span key={t} className="rounded-full bg-white/15 px-3 py-0.5 text-xs">
            {t}
          </span>
        ))}
      </div>
      <p className="mt-3 text-sm opacity-90">{b.note}</p>
      <div className="mt-4 flex gap-2">
        {BOARD.map((_, n) => (
          <button key={n} type="button" aria-label={`Show topic ${n + 1}`} aria-current={n === i} onClick={() => setI(n)} className={`h-2.5 w-2.5 rounded-full ${n === i ? "bg-highlight" : "bg-white/40"}`} />
        ))}
      </div>
    </aside>
  );
}

export function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle?: string; children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background">
      <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[1.05fr_.95fr] lg:gap-14 lg:py-14">
        <section className="hidden lg:block">
          <p className="mb-3 inline-block rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">AI mock interviews</p>
          <h2 className="text-4xl font-bold leading-tight xl:text-5xl">Practise the interview before it counts.</h2>
          <p className="mt-4 max-w-[48ch] text-muted-foreground">Adaptive questions, voice answers, coding challenges and a detailed report after every session, across the subjects employers actually ask.</p>
          <div className="mt-8 max-w-md">
            <Board />
          </div>
        </section>

        <div className="mx-auto w-full max-w-md">
          <Link href="/" className="mb-6 flex items-center justify-center gap-3 lg:justify-start" aria-label="AI Interview Assistant home">
            <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent text-lg font-bold text-primary-foreground">AI</span>
            <span className="font-display text-xl font-bold text-foreground">Interview Assistant</span>
          </Link>
          <Card className="border border-border p-6 shadow-lg sm:p-8">
            <div className="mb-6">
              <h1 className="mb-2 text-center text-3xl font-bold text-foreground">{title}</h1>
              {subtitle && <p className="text-center text-muted-foreground">{subtitle}</p>}
            </div>
            {children}
            {footer && <div className="mt-6 text-center text-sm">{footer}</div>}
          </Card>
        </div>
      </div>
    </div>
  );
}

export function Divider({ children = "or" }: { children?: React.ReactNode }) {
  return (
    <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground" role="separator">
      <span className="h-px flex-1 bg-border" />
      {children}
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}

export function Notice({ kind, children }: { kind: "error" | "success" | "info"; children: React.ReactNode }) {
  const styles = {
    error: "bg-destructive/10 text-destructive border-destructive/20",
    success: "bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20",
    info: "bg-primary/10 text-foreground border-primary/20",
  }[kind];
  return (
    <div role={kind === "error" ? "alert" : "status"} className={`mb-5 p-4 rounded-lg text-sm border ${styles}`}>
      {children}
    </div>
  );
}
