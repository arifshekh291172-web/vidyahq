"use client";

import * as React from "react";
import Link from "next/link";
import { motion, AnimatePresence, useScroll, useSpring } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  CalendarCheck,
  Check,
  ClipboardList,
  CreditCard,
  GraduationCap,
  Layers,
  Lock,
  Mail,
  MapPin,
  Menu,
  MessageSquare,
  Phone,
  Shield,
  ShieldCheck,
  Sparkles,
  User,
  UserCog,
  Users,
  X,
} from "lucide-react";
import { VidyaHQLogo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { HeroDashboardPreview } from "@/components/marketing/hero-preview";
import { FloatingOrb, Reveal, StaggerContainer, StaggerItem } from "@/components/ui/motion";
import { cn } from "@/lib/utils";

export interface InstituteHomeInfo {
  name: string;
  tagline: string;
  city: string;
  state: string;
  address: string;
  phone: string;
  email: string;
  academicYear: string;
  studentCount: number;
  teacherCount: number;
  batchCount: number;
}

const MODULES = [
  {
    icon: Users,
    title: "Students Directory",
    desc: "Manage admissions, parent details, documents, attendance percentages, and fee status from one place.",
    tone: "from-[#635BFF]/15 to-[#635BFF]/5 text-[#635BFF]",
  },
  {
    icon: CalendarCheck,
    title: "Daily Attendance",
    desc: "Mark batch-wise registers in seconds with duplicate protection and monthly calendar history.",
    tone: "from-[#22C7A9]/18 to-[#22C7A9]/5 text-[#0F766E] dark:text-[#5EEAD4]",
  },
  {
    icon: CreditCard,
    title: "Fees & Receipts",
    desc: "Track installments, discounts, overdue balances, refunds, and print official receipts cleanly.",
    tone: "from-[#8B5CF6]/16 to-[#8B5CF6]/5 text-[#7C3AED] dark:text-[#C4B5FD]",
  },
  {
    icon: ClipboardList,
    title: "Exams & Report Cards",
    desc: "Create exams, enter subject marks inline, auto-calculate grades & ranks, and print report cards.",
    tone: "from-blue-500/15 to-blue-500/5 text-blue-600 dark:text-blue-300",
  },
  {
    icon: GraduationCap,
    title: "Teachers & Faculty",
    desc: "Organize teacher profiles, subjects, schedules, attendance rates, and monthly salary tracking.",
    tone: "from-amber-500/15 to-amber-500/5 text-amber-700 dark:text-amber-300",
  },
  {
    icon: Layers,
    title: "Batches & Timetables",
    desc: "Monitor seat capacity, lead mentors, weekly schedules, and room/teacher conflict alerts.",
    tone: "from-emerald-500/15 to-emerald-500/5 text-emerald-700 dark:text-emerald-300",
  },
  {
    icon: MessageSquare,
    title: "Notices & Alerts",
    desc: "Post pinned announcements and maintain communication logs for students, parents, and staff.",
    tone: "from-pink-500/15 to-pink-500/5 text-pink-600 dark:text-pink-300",
  },
  {
    icon: BarChart3,
    title: "Reports & Payroll",
    desc: "Export CSV datasets, print PDF reports, and handle monthly staff payroll disbursements.",
    tone: "from-indigo-500/15 to-indigo-500/5 text-indigo-600 dark:text-indigo-300",
  },
];

const ROLE_PORTALS = [
  {
    title: "Institute Owner",
    desc: "Full control over institute settings, user accounts, roles, payroll, finance, and analytics.",
    icon: Shield,
    accent: "text-[#635BFF] bg-[#635BFF]/10",
  },
  {
    title: "Manager",
    desc: "Daily operations across students, batches, faculty, fees, attendance, exams, and reports.",
    icon: UserCog,
    accent: "text-[#8B5CF6] bg-[#8B5CF6]/10",
  },
  {
    title: "Teacher",
    desc: "Assigned batches, today's classes, quick attendance marking, marks entry, and study notes.",
    icon: GraduationCap,
    accent: "text-[#0F766E] dark:text-[#5EEAD4] bg-[#22C7A9]/15",
  },
  {
    title: "Student",
    desc: "Personal portal strictly for own attendance, fees/receipts, exam results, timetable, and notices.",
    icon: User,
    accent: "text-blue-600 dark:text-blue-300 bg-blue-500/10",
  },
];

export function LandingPage({ institute }: { institute: InstituteHomeInfo }) {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const { scrollYProgress } = useScroll();
  const scrollBarScale = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  const navLinks = [
    { label: "Free Tools", href: "/tools" },
    { label: "Study Guides", href: "/guides" },
    { label: "Modules", href: "#modules" },
    { label: "Portals", href: "#portals" },
    { label: "Contact", href: "#contact" },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: institute.name,
    description: institute.tagline,
    url: "https://vidyahq.onrender.com",
    email: institute.email,
    telephone: institute.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: institute.address,
      addressLocality: institute.city,
      addressRegion: institute.state,
      addressCountry: "IN",
    },
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* Sticky frosted header */}
      <header className="sticky top-0 z-40 border-b border-border/80 bg-surface/90 backdrop-blur-md supports-[backdrop-filter]:bg-surface/82">
        <motion.div
          aria-hidden="true"
          style={{ scaleX: scrollBarScale }}
          className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-gradient-to-r from-[#635BFF] via-[#8B5CF6] to-[#22C7A9]"
        />
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex min-w-0 items-center gap-2.5">
            <VidyaHQLogo size="sm" showText={false} />
            <span className="truncate text-base font-semibold tracking-[-0.025em] text-foreground">
              {institute.name}
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
            {navLinks.map((l) =>
              l.href.startsWith("/") ? (
                <Link
                  key={l.href}
                  href={l.href}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-[#F1F3FA] hover:text-foreground dark:hover:bg-[#1B243B]"
                >
                  {l.label}
                </Link>
              ) : (
                <a
                  key={l.href}
                  href={l.href}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-[#F1F3FA] hover:text-foreground dark:hover:bg-[#1B243B]"
                >
                  {l.label}
                </a>
              )
            )}
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            <ThemeToggle />
            <Button size="sm" asChild>
              <Link href="/login">
                Portal Login
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Button>
          </div>

          <div className="flex items-center gap-1.5 md:hidden">
            <ThemeToggle />
            <Button
              variant="ghost"
              size="icon"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              onClick={() => setMobileOpen((v) => !v)}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.nav
              aria-label="Mobile"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden border-t border-border bg-surface px-4 py-3 md:hidden"
            >
              <div className="flex flex-col gap-1">
                {navLinks.map((l) =>
                  l.href.startsWith("/") ? (
                    <Link
                      key={l.href}
                      href={l.href}
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg px-3 py-2.5 text-sm font-medium text-foreground hover:bg-[#F1F3FA] dark:hover:bg-[#1B243B]"
                    >
                      {l.label}
                    </Link>
                  ) : (
                    <a
                      key={l.href}
                      href={l.href}
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg px-3 py-2.5 text-sm font-medium text-foreground hover:bg-[#F1F3FA] dark:hover:bg-[#1B243B]"
                    >
                      {l.label}
                    </a>
                  )
                )}
                <div className="mt-2 border-t border-border pt-3">
                  <Button asChild className="w-full">
                    <Link href="/login">Portal Login</Link>
                  </Button>
                </div>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      <main id="main-content">
        {/* PRIVATE INSTITUTE HERO */}
        <section className="relative overflow-hidden vhq-grid-bg vhq-aurora">
          <FloatingOrb
            duration={11}
            className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#635BFF]/18 blur-3xl sm:h-96 sm:w-96"
          />
          <FloatingOrb
            duration={13}
            className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-[#22C7A9]/16 blur-3xl sm:h-80 sm:w-80"
          />
          <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 md:py-24 lg:grid-cols-12 lg:gap-10 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6"
            >
              <Badge variant="primary" className="mb-5 px-3 py-1 text-[10px] sm:text-[11px]">
                <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
                Private Institute Portal · Session {institute.academicYear}
              </Badge>
              <h1 className="text-[32px] font-semibold tracking-[-0.035em] leading-[1.09] text-foreground sm:text-5xl lg:text-[52px]">
                {institute.name}{" "}
                <span className="vhq-gradient-text bg-gradient-to-r from-[#635BFF] via-[#8B5CF6] to-[#22C7A9] bg-clip-text text-transparent">
                  Management Hub
                </span>
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-lg">
                Your dedicated workspace to run daily attendance, student records, fee receipts, exams, timetables, faculty, and staff payroll — all in one private portal.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:items-center">
                <Button size="lg" asChild className="w-full sm:w-auto">
                  <Link href="/login">
                    Open Institute Portal
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild className="w-full sm:w-auto">
                  <Link href="/tools">Free Student Tools</Link>
                </Button>
              </div>

              {/* Live single-institute counters */}
              <div className="mt-8 grid max-w-md grid-cols-3 gap-3">
                {[
                  { label: "Students", value: institute.studentCount },
                  { label: "Teachers", value: institute.teacherCount },
                  { label: "Batches", value: institute.batchCount },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-border bg-surface/80 px-3.5 py-3 backdrop-blur-md"
                  >
                    <div className="text-xl font-semibold tabular-nums text-foreground sm:text-2xl">
                      {stat.value}
                    </div>
                    <div className="text-[11px] text-muted-foreground">{stat.label}</div>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6"
            >
              <HeroDashboardPreview />
            </motion.div>
          </div>
        </section>

        {/* ROLE ACCESS PORTALS */}
        <section id="portals" className="border-y border-border bg-surface/70 py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal className="mx-auto max-w-2xl text-center">
              <Badge variant="teal" className="mb-3">
                Private Role Access
              </Badge>
              <h2 className="text-2xl font-semibold tracking-[-0.03em] sm:text-4xl">
                Dedicated dashboards for your entire team
              </h2>
              <p className="mt-2.5 text-sm text-muted-foreground">
                Invite-only access managed directly by the Institute Owner in Settings → Administration.
              </p>
            </Reveal>

            <StaggerContainer className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {ROLE_PORTALS.map((portal) => (
                <StaggerItem key={portal.title}>
                  <Link
                    href="/login"
                    className="vhq-card vhq-card-hover group flex h-full flex-col p-5"
                  >
                    <div className={cn("mb-4 flex h-11 w-11 items-center justify-center rounded-xl", portal.accent)}>
                      <portal.icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="text-[15px] font-semibold text-foreground">{portal.title}</h3>
                    <p className="mt-2 flex-1 text-xs leading-relaxed text-muted-foreground">
                      {portal.desc}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-primary group-hover:underline">
                      Sign in <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        </section>

        {/* MODULES GRID */}
        <section id="modules" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <Reveal className="mx-auto max-w-2xl text-center">
            <Badge variant="secondary" className="mb-3">
              Inside Your Workspace
            </Badge>
            <h2 className="text-2xl font-semibold tracking-[-0.03em] sm:text-4xl">
              Everything your institute runs daily
            </h2>
          </Reveal>

          <StaggerContainer className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {MODULES.map((m) => (
              <StaggerItem key={m.title}>
                <div className="vhq-card vhq-card-hover group flex h-full flex-col p-5">
                  <div
                    className={cn(
                      "mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-2",
                      m.tone
                    )}
                  >
                    <m.icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-[15px] font-semibold text-foreground">{m.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{m.desc}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </section>

        {/* PERSONAL SETUP GUIDE */}
        <section id="setup" className="border-t border-border bg-surface/60 py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal className="mx-auto max-w-2xl text-center">
              <Badge variant="primary" className="mb-3">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                Quick Personalization
              </Badge>
              <h2 className="text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">
                Make this portal completely yours
              </h2>
            </Reveal>

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { step: "01", title: "Update Institute Profile", desc: "Open Settings → Institute to set your real name, address, phone, email, and GST number." },
                { step: "02", title: "Add Your Staff & Faculty", desc: "Create private logins for your manager, teachers, and students under Settings → Administration." },
                { step: "03", title: "Create Batches & Fee Plans", desc: "Configure your real batches, monthly/quarterly fee plans, and enroll your students." },
                { step: "04", title: "Connect Database Anytime", desc: "Add your Supabase keys on Render whenever you want cloud PostgreSQL persistence across restarts." },
              ].map((s) => (
                <div key={s.step} className="vhq-card p-5">
                  <span className="font-mono text-xs font-semibold text-primary">STEP {s.step}</span>
                  <h3 className="mt-2 text-sm font-semibold text-foreground">{s.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* INSTITUTE CONTACT CARD */}
        <section id="contact" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="vhq-card relative overflow-hidden p-6 sm:p-10">
            <div className="grid items-center gap-8 md:grid-cols-12">
              <div className="md:col-span-7">
                <Badge variant="teal" className="mb-3">
                  <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                  Private Access Only
                </Badge>
                <h2 className="text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">
                  {institute.name}
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  {institute.tagline}
                </p>
                <ul className="mt-5 space-y-2.5 text-xs text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 shrink-0 text-primary" />
                    <span>{institute.address}, {institute.city}, {institute.state}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Phone className="h-4 w-4 shrink-0 text-primary" />
                    <span>{institute.phone}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Mail className="h-4 w-4 shrink-0 text-primary" />
                    <span>{institute.email}</span>
                  </li>
                </ul>
              </div>
              <div className="flex flex-col gap-3 rounded-2xl border border-border bg-background/80 p-6 md:col-span-5">
                <div className="text-sm font-semibold text-foreground">Ready to sign in?</div>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Public signup is disabled for security. Only authorized institute accounts can access student, attendance, fee, and examination records.
                </p>
                <ul className="space-y-1.5 text-xs text-foreground">
                  <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-[#16A38A]" /> Role-based security</li>
                  <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-[#16A38A]" /> Printable receipts & report cards</li>
                  <li className="flex items-center gap-2"><Check className="h-3.5 w-3.5 text-[#16A38A]" /> Works on mobile, tablet & desktop</li>
                </ul>
                <Button asChild className="mt-2 w-full">
                  <Link href="/login">
                    Sign In to Portal
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-surface py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-center text-xs text-muted-foreground md:flex-row md:px-6 md:text-left lg:px-8">
          <div className="flex flex-wrap items-center justify-center gap-2 md:justify-start">
            <VidyaHQLogo size="sm" showText={false} />
            <span className="font-semibold text-foreground">{institute.name}</span>
            <span>· Academic Year {institute.academicYear}</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            <span>
              Dev: <strong className="text-foreground">Arif Shekh</strong>
            </span>
            <a href="tel:+917900192766" className="tabular-nums hover:text-primary">
              7900192766
            </a>
            <a href="mailto:arifshekh291172@gmail.com" className="hover:text-primary">
              arifshekh291172@gmail.com
            </a>
          </div>
          <Link href="/login" className="shrink-0 font-medium text-primary hover:underline">
            Authorized Portal Login →
          </Link>
        </div>
      </footer>
    </div>
  );
}
