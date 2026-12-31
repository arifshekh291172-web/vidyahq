import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { STUDY_GUIDES, getGuideBySlug } from "@/lib/guides-data";
import { readDb } from "@/lib/db";
import { VidyaHQLogo } from "@/components/brand/logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export async function generateStaticParams() {
  return STUDY_GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) return { title: "Guide Not Found" };
  return {
    title: guide.title,
    description: guide.description,
    keywords: guide.keywords,
    alternates: { canonical: `/guides/${guide.slug}` },
    openGraph: {
      title: guide.title,
      description: guide.description,
      type: "article",
    },
  };
}

export default async function GuideDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide) notFound();
  const db = readDb();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: guide.description,
    datePublished: guide.publishedDate,
    author: { "@type": "Person", name: "Arif Shekh" },
    publisher: { "@type": "Organization", name: db.institute.name },
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <header className="sticky top-0 z-40 border-b border-border/80 bg-surface/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex min-w-0 items-center gap-2.5">
            <VidyaHQLogo size="sm" showText={false} />
            <span className="truncate text-sm font-semibold">{db.institute.name}</span>
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button size="sm" variant="outline" asChild>
              <Link href="/tools">Free Tools</Link>
            </Button>
          </div>
        </div>
      </header>

      <article id="main-content" className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
        <Link href="/guides" className="mb-4 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-3.5 w-3.5" /> All Study Guides
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="teal">{guide.category}</Badge>
          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="h-3.5 w-3.5" /> {guide.readMinutes} min read · Updated {guide.publishedDate}
          </span>
        </div>

        <h1 className="mt-4 text-3xl font-semibold tracking-[-0.03em] leading-tight sm:text-4xl">
          {guide.title}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">
          {guide.description}
        </p>

        <div className="mt-10 space-y-8 border-t border-border pt-8">
          {guide.sections.map((sec) => (
            <section key={sec.heading} className="space-y-3">
              <h2 className="text-xl font-semibold tracking-[-0.02em] text-foreground">
                {sec.heading}
              </h2>
              {sec.paragraphs.map((p, idx) => (
                <p key={idx} className="text-sm leading-7 text-muted-foreground">
                  {p}
                </p>
              ))}
              {sec.bullets && (
                <ul className="space-y-2 rounded-2xl border border-border bg-surface p-5 text-sm text-foreground">
                  {sec.bullets.map((b) => (
                    <li key={b} className="flex gap-2.5 leading-relaxed">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        <div className="mt-12 flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-6 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-sm font-semibold">Try our free instant calculators</h3>
            <p className="text-xs text-muted-foreground">
              Percentage, 75% attendance target, CGPA converter & exam countdown.
            </p>
          </div>
          <Button asChild size="sm">
            <Link href="/tools">
              Open Free Tools <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </article>
    </div>
  );
}

