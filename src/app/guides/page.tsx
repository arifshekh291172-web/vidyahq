import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, Clock } from "lucide-react";
import { readDb } from "@/lib/db";
import { STUDY_GUIDES } from "@/lib/guides-data";
import { VidyaHQLogo } from "@/components/brand/logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Free Study Guides & Exam Strategy Articles",
  description:
    "Actionable guides for maintaining 75%+ attendance, spaced-repetition revision schedules for JEE/NEET/Boards, CGPA conversion rules, and mock test analysis.",
  alternates: { canonical: "/guides" },
};

export default function GuidesIndexPage() {
  const db = readDb();
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border/80 bg-surface/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex min-w-0 items-center gap-2.5">
            <VidyaHQLogo size="sm" showText={false} />
            <span className="truncate text-sm font-semibold sm:text-base">{db.institute.name}</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link href="/tools" className="hidden text-xs font-medium text-muted-foreground hover:text-foreground sm:inline">
              Free Tools
            </Link>
            <ThemeToggle />
            <Button size="sm" asChild>
              <Link href="/login">Portal Login</Link>
            </Button>
          </div>
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <Link href="/" className="mb-3 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
        </Link>
        <div className="mb-2">
          <Badge variant="primary">
            <BookOpen className="h-3 w-3" /> Free Study Library
          </Badge>
        </div>
        <h1 className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
          Study Guides & Exam Tips
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Practical, original articles to help students boost exam accuracy, manage attendance, and plan smarter revision cycles.
        </p>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {STUDY_GUIDES.map((g) => (
            <Link
              key={g.slug}
              href={`/guides/${g.slug}`}
              className="vhq-card vhq-card-hover group flex flex-col justify-between p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="teal">{g.category}</Badge>
                  <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                    <Clock className="h-3 w-3" /> {g.readMinutes} min read
                  </span>
                </div>
                <h2 className="mt-3 text-lg font-semibold tracking-[-0.02em] text-foreground group-hover:text-primary">
                  {g.title}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  {g.description}
                </p>
              </div>
              <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-primary">
                Read article <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </main>

      <footer className="border-t border-border bg-surface py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-xs text-muted-foreground sm:flex-row sm:px-6">
          <span>{db.institute.name} · Study Library</span>
          <span>
            Dev: <strong className="text-foreground">Arif Shekh</strong> ·{" "}
            <a href="tel:+917900192766" className="hover:text-primary">7900192766</a> ·{" "}
            <a href="mailto:arifshekh291172@gmail.com" className="hover:text-primary">arifshekh291172@gmail.com</a>
          </span>
        </div>
      </footer>
    </div>
  );
}

