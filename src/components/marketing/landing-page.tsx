"use client";

import * as React from "react";
import Link from "next/link";
import { motion, AnimatePresence, useScroll, useSpring } from "framer-motion";
import { toast } from "sonner";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Building2,
  CalendarCheck,
  Check,
  ChevronDown,
  ClipboardList,
  CreditCard,
  GraduationCap,
  Layers,
  Lock,
  Menu,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { VidyaHQLogo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Field, Input, Select, Textarea } from "@/components/ui/input";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { HeroDashboardPreview } from "@/components/marketing/hero-preview";
import { FloatingOrb, Reveal, StaggerContainer, StaggerItem } from "@/components/ui/motion";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { label: "Product", href: "#preview" },
  { label: "Features", href: "#features" },
  { label: "Solutions", href: "#solutions" },
  { label: "Pricing", href: "#pricing" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
];

const FEATURES = [
  {
    icon: Users,
    title: "Student Management",
    desc: "360° student profiles with parent contacts, admission records, documents, academic trends, and bulk batch tools.",
    tone: "from-[#635BFF]/15 to-[#635BFF]/5 text-[#635BFF]",
  },
  {
    icon: CalendarCheck,
    title: "Smart Attendance",
    desc: "One-click batch marking, duplicate-record protection, Present / Absent / Late / Leave statuses, and monthly heatmaps.",
    tone: "from-[#22C7A9]/18 to-[#22C7A9]/5 text-[#0F766E] dark:text-[#5EEAD4]",
  },
  {
    icon: CreditCard,
    title: "Fee Collection",
    desc: "Structured fee plans, partial payments, discounts, refunds, overdue tracking, and printable invoices & receipts.",
    tone: "from-[#8B5CF6]/16 to-[#8B5CF6]/5 text-[#7C3AED] dark:text-[#C4B5FD]",
  },
  {
    icon: ClipboardList,
    title: "Examination Management",
    desc: "Schedule exams, enter subject marks inline, auto-compute percentages, grades, batch rankings, and report cards.",
    tone: "from-blue-500/15 to-blue-500/5 text-blue-600 dark:text-blue-300",
  },
  {
    icon: GraduationCap,
    title: "Teacher Management",
    desc: "Track faculty profiles, subject assignments, class schedules, attendance rates, payroll records, and performance scores.",
    tone: "from-amber-500/15 to-amber-500/5 text-amber-700 dark:text-amber-300",
  },
  {
    icon: Layers,
    title: "Batch Management",
    desc: "Organize cohorts with seat capacity meters, lead faculty, timetables, subject allocations, and attendance analytics.",
    tone: "from-emerald-500/15 to-emerald-500/5 text-emerald-700 dark:text-emerald-300",
  },
  {
    icon: MessageSquare,
    title: "Parent Communication",
    desc: "Centralized notices and targeted announcements with ready-to-wire Email, SMS, and WhatsApp provider hooks.",
    tone: "from-pink-500/15 to-pink-500/5 text-pink-600 dark:text-pink-300",
  },
  {
    icon: BarChart3,
    title: "Analytics & Reports",
    desc: "Interactive enrollment, revenue, attendance, and exam reports with instant CSV export and print-ready PDF views.",
    tone: "from-indigo-500/15 to-indigo-500/5 text-indigo-600 dark:text-indigo-300",
  },
];

const SOLUTIONS = [
  {
    title: "Coaching Institutes",
    desc: "Run JEE, NEET, and competitive prep cohorts with batch capacity planning, mock ranklists, and installment tracking.",
    points: ["Multi-batch timetables", "Automated rank calculation", "Parent fee alerts"],
    icon: Sparkles,
  },
  {
    title: "Schools & Colleges",
    desc: "Coordinate grades, departments, faculty payroll, academic calendars, and structured parent communication.",
    points: ["Role-based portals", "Report card generation", "Staff payroll ledger"],
    icon: Building2,
  },
  {
    title: "Test Prep Academies",
    desc: "Track daily attendance velocity, subject-wise weakness areas, and study material distribution across branches.",
    points: ["Digital resource library", "Attendance calendar", "Exam analytics"],
    icon: ClipboardList,
  },
  {
    title: "Skill & Coding Bootcamps",
    desc: "Manage weekend cohorts, project assessments, student documents, and one-time cohort fee invoicing cleanly.",
    points: ["Flexible fee plans", "Document vault", "Cohort performance"],
    icon: BookOpen,
  },
];

const FAQS = [
  {
    q: "How do the four user roles work inside VidyaHQ?",
    a: "Every user receives a dedicated experience protected by server-side role-based access control: Owners govern billing, permissions, and institute settings; Managers oversee daily operations and reports; Teachers manage assigned batches, attendance, and marks; Students access only their own attendance, fees, results, timetable, and materials.",
  },
  {
    q: "Can we switch between demo exploration and production Supabase PostgreSQL?",
    a: "Yes. VidyaHQ ships with full Supabase Auth, PostgreSQL schema, and Row Level Security policies in supabase/schema.sql. When Supabase keys are configured in environment variables, production mode activates automatically. Without keys, an explicit Demo Mode lets clients explore all workflows safely.",
  },
  {
    q: "How does VidyaHQ prevent duplicate attendance or inaccurate fee records?",
    a: "Attendance records enforce uniqueness across student, batch, and date both in PostgreSQL and in the API layer, warning users before overwriting an existing sheet. Fee payments never report success until the backend verifies and records the transaction against the invoice balance.",
  },
  {
    q: "Can we export data and print invoices or report cards?",
    a: "Every major table and report supports one-click CSV export with formula-injection protection, while invoices, receipts, student report cards, and analytics reports include clean print-to-PDF layouts.",
  },
  {
    q: "Are the pricing tiers and metrics shown on this page real customer data?",
    a: "No — all landing page statistics, testimonials, and pricing figures are explicitly labeled as illustrative examples to demonstrate the platform experience.",
  },
];

const PREVIEW_TABS = [
  {
    id: "admin",
    label: "Admin Command Center",
    heading: "Real-time clarity across every batch, fee cycle, and teacher.",
    description:
      "Track admissions growth, monthly revenue, attendance velocity, and overdue follow-ups with date range filtering and zero spreadsheet wrangling.",
    bullets: ["8 live KPI widgets", "4 interactive Recharts visualizations", "Role-aware global search"],
    stats: [
      { k: "Total Students", v: "1,248" },
      { k: "Today's Attendance", v: "95.2%" },
      { k: "Fee Recovery", v: "92.8%" },
      { k: "Active Batches", v: "18" },
    ],
  },
  {
    id: "attendance",
    label: "Smart Attendance Grid",
    heading: "Complete batch attendance in under 20 seconds.",
    description:
      "Select a date and batch, hit Mark All Present, adjust exceptions with color-and-icon statuses, and save with automatic duplicate conflict detection.",
    bullets: ["Present / Absent / Late / Leave", "Duplicate record guard", "Monthly calendar view"],
    stats: [
      { k: "Present", v: "34" },
      { k: "Late", v: "2" },
      { k: "Absent", v: "3" },
      { k: "Leave", v: "1" },
    ],
  },
  {
    id: "fees",
    label: "Finance & Receipts",
    heading: "Clean invoicing, partial payments, and instant receipts.",
    description:
      "Create flexible quarterly or monthly plans, record cash/UPI/bank payments with receipts, track refunds, and keep overdue balances front and center.",
    bullets: ["Printable tax receipts", "Discount & refund ledger", "Gateway-ready backend"],
    stats: [
      { k: "Collected", v: "₹4.65L" },
      { k: "Pending", v: "₹84K" },
      { k: "Overdue", v: "₹25.5K" },
      { k: "Receipts", v: "148" },
    ],
  },
  {
    id: "exams",
    label: "Exams & Report Cards",
    heading: "From raw marks entry to ranked, printable report cards.",
    description:
      "Enter subject marks inline with instant validation against max marks. VidyaHQ calculates totals, percentages, letter grades, and class ranks automatically.",
    bullets: ["Automatic rank calculation", "Printable report card view", "Student portal publishing"],
    stats: [
      { k: "Class Avg", v: "83.4%" },
      { k: "Highest", v: "93.3%" },
      { k: "Pass Rate", v: "100%" },
      { k: "Graded", v: "40/40" },
    ],
  },
] as const;

export function LandingPage() {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const { scrollYProgress } = useScroll();
  const scrollBarScale = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });
  const [annual, setAnnual] = React.useState(true);
  const [previewTab, setPreviewTab] = React.useState<(typeof PREVIEW_TABS)[number]["id"]>("admin");
  const [openFaq, setOpenFaq] = React.useState<number | null>(0);
  const [contactSubmitting, setContactSubmitting] = React.useState(false);
  const [contactForm, setContactForm] = React.useState({
    name: "",
    email: "",
    instituteName: "",
    studentCount: "100-500 students",
    message: "",
  });

  const activePreview = PREVIEW_TABS.find((t) => t.id === previewTab) ?? PREVIEW_TABS[0];

  const pricing = [
    {
      name: "Starter",
      desc: "For growing coaching centers launching digital operations.",
      price: annual ? "₹1,999" : "₹2,499",
      popular: false,
      features: [
        "Up to 250 active students",
        "Attendance & batch scheduling",
        "Fee invoicing & PDF receipts",
        "2 admin & manager seats",
        "CSV exports & email support",
      ],
    },
    {
      name: "Professional",
      desc: "Complete OS for multi-batch institutes and academies.",
      price: annual ? "₹4,499" : "₹5,499",
      popular: true,
      features: [
        "Up to 2,000 active students",
        "All 4 role portals (Owner, Manager, Teacher, Student)",
        "Exams, rankings & printable report cards",
        "Staff payroll & analytics hub",
        "Communication center & priority support",
      ],
    },
    {
      name: "Enterprise",
      desc: "Dedicated tenancy and integrations for large networks.",
      price: "Custom",
      popular: false,
      features: [
        "Unlimited students & branches",
        "Dedicated Supabase PostgreSQL & SSO",
        "Custom Email, SMS & WhatsApp gateways",
        "Onboarding & data migration specialist",
        "SLA-backed support & audit logs",
      ],
    },
  ];

  async function handleContactSubmit(e: React.FormEvent) {
    e.preventDefault();
    setContactSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(contactForm),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Could not send inquiry");
        return;
      }
      toast.success(data.message ?? "Inquiry received!");
      setContactForm({
        name: "",
        email: "",
        instituteName: "",
        studentCount: "100-500 students",
        message: "",
      });
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setContactSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Sticky glass navigation */}
      <header className="sticky top-0 z-40 border-b border-border/80 bg-surface/90 backdrop-blur-md supports-[backdrop-filter]:bg-surface/82">
        <motion.div
          aria-hidden="true"
          style={{ scaleX: scrollBarScale }}
          className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-gradient-to-r from-[#635BFF] via-[#8B5CF6] to-[#22C7A9]"
        />
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="shrink-0 rounded-lg">
            <VidyaHQLogo />
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-[#F1F3FA] hover:text-foreground dark:hover:bg-[#1B243B]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            <ThemeToggle />
            <Button variant="ghost" size="sm" asChild>
              <Link href="/login">Login</Link>
            </Button>
            <Button size="sm" asChild>
              <Link href="/register">
                Start Free Trial
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Button>
          </div>

          <div className="flex items-center gap-1.5 lg:hidden">
            <ThemeToggle />
            <Button
              variant="ghost"
              size="icon"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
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
              className="overflow-hidden border-t border-border bg-surface px-4 py-3 lg:hidden"
            >
              <div className="flex flex-col gap-1">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-2.5 text-sm font-medium text-foreground hover:bg-[#F1F3FA] dark:hover:bg-[#1B243B]"
                  >
                    {link.label}
                  </a>
                ))}
                <div className="mt-2 grid grid-cols-2 gap-2 border-t border-border pt-3">
                  <Button variant="outline" asChild>
                    <Link href="/login">Login</Link>
                  </Button>
                  <Button asChild>
                    <Link href="/register">Start Free Trial</Link>
                  </Button>
                </div>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      <main id="main-content">
        {/* HERO SECTION */}
        <section className="relative overflow-hidden vhq-grid-bg vhq-aurora">
          <FloatingOrb
            duration={11}
            className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#635BFF]/18 blur-3xl sm:h-96 sm:w-96"
          />
          <FloatingOrb
            duration={13}
            className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-[#22C7A9]/16 blur-3xl sm:h-80 sm:w-80"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_65%_50%_at_50%_-10%,rgba(99,91,255,0.16),transparent)]"
          />
          <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 md:py-24 lg:grid-cols-12 lg:gap-10 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6"
            >
              <Badge variant="primary" className="mb-5 px-3 py-1 text-[10px] sm:text-[11px]">
                <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
                Smarter Institute Management. Better Learning Outcomes.
              </Badge>
              <h1 className="text-[32px] font-semibold tracking-[-0.035em] leading-[1.09] text-foreground sm:text-5xl lg:text-[54px]">
                Everything Your Institute Needs.{" "}
                <span className="vhq-gradient-text bg-gradient-to-r from-[#635BFF] via-[#8B5CF6] to-[#22C7A9] bg-clip-text text-transparent">
                  One Intelligent Platform.
                </span>
              </h1>
              <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-lg">
                Manage students, attendance, fees, teachers, examinations and institute operations from one powerful dashboard.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center">
                <Button size="lg" asChild className="w-full sm:w-auto">
                  <Link href="/register">
                    Start Free Trial
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild className="w-full sm:w-auto">
                  <Link href="/login">Explore Platform</Link>
                </Button>
              </div>
              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-[#16A38A]" aria-hidden="true" />
                  4 role-specific portals
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-[#16A38A]" aria-hidden="true" />
                  Supabase RLS security
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-[#16A38A]" aria-hidden="true" />
                  Interactive Demo Mode
                </span>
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

        {/* TRUST & ILLUSTRATIVE STATS */}
        <section className="border-y border-border bg-surface/80 py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8 flex flex-col items-center justify-between gap-2 text-center sm:flex-row sm:text-left">
              <p className="text-sm font-medium text-foreground">
                Designed for high-growth coaching institutes, schools, and academies
              </p>
              <Badge variant="warning">Illustrative metrics</Badge>
            </div>
            <StaggerContainer className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {[
                { label: "Institutes Modeled", value: "1,200+", note: "Illustrative benchmark" },
                { label: "Students Tracked", value: "480K+", note: "Illustrative scale" },
                { label: "Attendance Accuracy", value: "98.4%", note: "Duplicate-guarded" },
                { label: "Faster Fee Recovery", value: "42%", note: "Illustrative outcome" },
              ].map((stat) => (
                <StaggerItem key={stat.label}>
                  <div className="h-full rounded-2xl border border-border bg-background/70 p-4 transition-colors hover:border-primary/30 sm:p-5">
                    <div className="text-xl font-semibold tracking-[-0.03em] tabular-nums text-foreground sm:text-3xl">
                      {stat.value}
                    </div>
                    <div className="mt-1 text-xs font-medium text-foreground sm:text-sm">{stat.label}</div>
                    <div className="mt-0.5 text-[10px] text-muted-foreground sm:text-[11px]">{stat.note}</div>
                  </div>
                </StaggerItem>
              ))}
            </StaggerContainer>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-x-10 gap-y-4 text-sm font-semibold tracking-tight text-muted-foreground/75">
              <span>Apex Scholars*</span>
              <span>Vanguard Prep*</span>
              <span>Meridian Academy*</span>
              <span>Kinetix Science*</span>
              <span>Nova Learning*</span>
            </div>
            <p className="mt-3 text-center text-[11px] text-muted-foreground">
              *Illustrative example institute names for product demonstration.
            </p>
          </div>
        </section>

        {/* FEATURES SECTION */}
        <section id="features" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="secondary" className="mb-3">
              Platform Capabilities
            </Badge>
            <h2 className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
              Every daily workflow, unified and crafted for speed
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Replace fragmented spreadsheets, paper registers, and disconnected payment logs with one cohesive SaaS operating system.
            </p>
          </div>
          <StaggerContainer className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feat) => (
              <StaggerItem key={feat.title}>
                <div className="vhq-card vhq-card-hover group flex h-full flex-col p-5">
                  <div
                    className={cn(
                      "mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-2",
                      feat.tone
                    )}
                  >
                    <feat.icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-[15px] font-semibold tracking-[-0.015em] text-foreground">
                    {feat.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                    {feat.desc}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </section>

        {/* INTERACTIVE PRODUCT PREVIEW */}
        <section id="preview" className="border-y border-border bg-surface/60 py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <Badge variant="primary" className="mb-3">
                Product Preview
              </Badge>
              <h2 className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
                Built for calm focus, even at peak admissions
              </h2>
            </div>

            <div className="no-scrollbar mt-8 flex justify-start gap-2 overflow-x-auto pb-1 sm:justify-center sm:flex-wrap">
              {PREVIEW_TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setPreviewTab(t.id)}
                  className={cn(
                    "relative shrink-0 rounded-full border px-4 py-2 text-xs font-medium transition-all cursor-pointer",
                    previewTab === t.id
                      ? "border-primary bg-primary text-white shadow-sm"
                      : "border-border bg-surface text-muted-foreground hover:text-foreground"
                  )}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="relative mt-8 overflow-hidden rounded-3xl border border-white/70 bg-surface/92 p-5 shadow-[0_24px_70px_-22px_rgba(99,91,255,0.22),0_1px_0_rgba(255,255,255,0.85)_inset] backdrop-blur-xl sm:p-10 dark:border-[#2C3758] dark:bg-surface/90 dark:shadow-[0_24px_70px_-22px_rgba(0,0,0,0.72),0_1px_0_rgba(255,255,255,0.08)_inset]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activePreview.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  className="grid items-center gap-8 lg:grid-cols-12"
                >
                  <div className="lg:col-span-6">
                    <Badge variant="teal" className="mb-3">
                      {activePreview.label}
                    </Badge>
                    <h3 className="text-xl font-semibold tracking-[-0.025em] text-foreground sm:text-2xl">
                      {activePreview.heading}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                      {activePreview.description}
                    </p>
                    <ul className="mt-5 space-y-2.5 text-sm text-foreground">
                      {activePreview.bullets.map((b) => (
                        <li key={b} className="flex items-center gap-2.5">
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#22C7A9]/15 text-[#0F766E] dark:text-[#5EEAD4]">
                            <Check className="h-3 w-3" aria-hidden="true" />
                          </span>
                          {b}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-7">
                      <Button asChild className="w-full sm:w-auto">
                        <Link href="/login">
                          Launch Live Demo Workspace
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3 lg:col-span-6">
                    {activePreview.stats.map((s, idx) => (
                      <motion.div
                        key={s.k}
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: idx * 0.05, duration: 0.28 }}
                        className="rounded-2xl border border-border bg-background p-4 sm:p-5"
                      >
                        <div className="text-[11px] font-medium text-muted-foreground sm:text-xs">{s.k}</div>
                        <div className="mt-2 text-xl font-semibold tracking-[-0.03em] tabular-nums text-foreground sm:text-2xl">
                          {s.v}
                        </div>
                        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-border">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${65 + idx * 8}%` }}
                            transition={{ duration: 0.6, delay: 0.1 + idx * 0.08 }}
                            className="h-full rounded-full bg-gradient-to-r from-[#635BFF] to-[#22C7A9]"
                          />
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
              Go live in four structured steps
            </h2>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { step: "01", title: "Create Institute", desc: "Configure branding, academic year, currency, and admin security policies." },
              { step: "02", title: "Add Students and Teachers", desc: "Enroll cohorts, assign faculty subjects, and define structured fee plans." },
              { step: "03", title: "Manage Daily Operations", desc: "Record attendance, publish notices, collect payments, and schedule classes." },
              { step: "04", title: "Track Performance", desc: "Publish exam results, generate report cards, and export executive reports." },
            ].map((item) => (
              <div key={item.step} className="vhq-card relative p-6">
                <span className="font-mono text-xs font-semibold text-primary">
                  STEP {item.step}
                </span>
                <h3 className="mt-2 text-base font-semibold tracking-[-0.015em] text-foreground">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* SOLUTIONS */}
        <section id="solutions" className="border-t border-border bg-surface/50 py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <Badge variant="teal" className="mb-3">
                Solutions
              </Badge>
              <h2 className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
                Tailored to every learning organization
              </h2>
            </div>
            <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
              {SOLUTIONS.map((sol) => (
                <div key={sol.title} className="vhq-card vhq-card-hover p-6">
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <sol.icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-base font-semibold text-foreground">{sol.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{sol.desc}</p>
                  <ul className="mt-4 space-y-1.5 border-t border-border pt-4 text-xs text-foreground">
                    {sol.points.map((pt) => (
                      <li key={pt} className="flex items-center gap-2">
                        <Check className="h-3.5 w-3.5 text-[#16A38A]" aria-hidden="true" />
                        {pt}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* PRICING */}
        <section id="pricing" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="warning" className="mb-3">
              Illustrative Pricing
            </Badge>
            <h2 className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
              Simple, transparent plans that scale with your campus
            </h2>
            <p className="mt-2 text-xs text-muted-foreground">
              Demo pricing shown below for illustration only. No real billing is triggered during trial.
            </p>
            <div className="mt-6 inline-flex items-center rounded-full border border-border bg-surface p-1">
              <button
                type="button"
                onClick={() => setAnnual(false)}
                className={cn(
                  "rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                  !annual ? "bg-primary text-white" : "text-muted-foreground"
                )}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setAnnual(true)}
                className={cn(
                  "rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                  annual ? "bg-primary text-white" : "text-muted-foreground"
                )}
              >
                Annual (Save 20%)
              </button>
            </div>
          </div>

          <Reveal className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {pricing.map((tier) => (
              <motion.div
                key={tier.name}
                whileHover={{ y: -5 }}
                transition={{ type: "spring", stiffness: 320, damping: 24 }}
                className={cn(
                  "relative flex flex-col rounded-2xl border p-7 backdrop-blur-md transition-shadow",
                  tier.popular
                    ? "border-primary/60 bg-gradient-to-b from-primary/[0.06] via-surface to-surface shadow-[0_24px_60px_-20px_rgba(99,91,255,0.34),0_1px_0_rgba(255,255,255,0.9)_inset] ring-1 ring-primary/25 dark:from-primary/[0.14] dark:shadow-[0_24px_60px_-20px_rgba(0,0,0,0.75),0_1px_0_rgba(255,255,255,0.1)_inset]"
                    : "border-border bg-surface/95 shadow-[0_1px_0_rgba(255,255,255,0.8)_inset,var(--vhq-shadow-sm)] dark:shadow-[0_1px_0_rgba(255,255,255,0.06)_inset,var(--vhq-shadow-sm)]"
                )}
              >
                {tier.popular && (
                  <Badge className="absolute -top-3 left-6 border-primary bg-primary text-white shadow-sm dark:text-white">
                    Most Popular
                  </Badge>
                )}
                <h3 className="text-lg font-semibold text-foreground">{tier.name}</h3>
                <p className="mt-1 text-xs text-muted-foreground">{tier.desc}</p>
                <div className="mt-6 flex items-baseline gap-1">
                  <span className="text-4xl font-semibold tracking-[-0.03em] tabular-nums text-foreground">
                    {tier.price}
                  </span>
                  {tier.price !== "Custom" && (
                    <span className="text-xs text-muted-foreground">/ month*</span>
                  )}
                </div>
                <ul className="mt-6 flex-1 space-y-3 text-sm text-foreground">
                  {tier.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#16A38A]" aria-hidden="true" />
                      <span className="text-xs leading-relaxed text-muted-foreground">{f}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  className="mt-8 w-full"
                  variant={tier.popular ? "primary" : "outline"}
                  asChild
                >
                  <Link href={tier.price === "Custom" ? "#contact" : "/register"}>
                    {tier.price === "Custom" ? "Talk to Sales" : "Start Free Trial"}
                  </Link>
                </Button>
              </motion.div>
            ))}
          </Reveal>
        </section>

        {/* ABOUT & SECURITY */}
        <section id="about" className="border-y border-border bg-surface/60 py-20">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
            <div>
              <Badge variant="primary" className="mb-3">
                About VidyaHQ
              </Badge>
              <h2 className="text-3xl font-semibold tracking-[-0.03em]">
                Engineered for trust, clarity, and measurable learning outcomes
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                Educational leaders spend too many hours reconciling fee sheets, chasing attendance registers, and preparing exam summaries. VidyaHQ unifies operations into a fast, role-aware platform backed by strict PostgreSQL Row Level Security and modern web standards.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                { icon: ShieldCheck, title: "Row Level Security", desc: "Students can only query their own attendance, fees, and report cards." },
                { icon: Lock, title: "Role-Based Access", desc: "Owner-only governance prevents accidental manager privilege escalation." },
                { icon: CreditCard, title: "Verified Ledger", desc: "Payment confirmation never fakes success without backend persistence." },
                { icon: BarChart3, title: "Export Ownership", desc: "Full CSV export and clean print-to-PDF reports across all modules." },
              ].map((card) => (
                <div key={card.title} className="vhq-card p-5">
                  <card.icon className="h-5 w-5 text-primary" aria-hidden="true" />
                  <h3 className="mt-3 text-sm font-semibold text-foreground">{card.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{card.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* TESTIMONIALS */}
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col items-center justify-between gap-2 text-center sm:flex-row sm:text-left">
            <div>
              <h2 className="text-3xl font-semibold tracking-[-0.03em]">
                Trusted by academic leaders
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Illustrative customer stories representing typical institute outcomes.
              </p>
            </div>
            <Badge variant="warning">Illustrative testimonials</Badge>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {[
              {
                quote: "Switching our 600-student coaching center to VidyaHQ cut monthly fee reconciliation from four days to under an hour.",
                name: "Dr. Meenakshi Rao",
                role: "Director, Apex Scholars (Illustrative)",
              },
              {
                quote: "Teachers finally love marking attendance. One tap marks the batch present, flags late entries, and updates parents cleanly.",
                name: "Rajiv Malhotra",
                role: "Academic Head, Vanguard Prep (Illustrative)",
              },
              {
                quote: "Having separate portals for students, faculty, and managers eliminated constant WhatsApp pings for receipts and exam ranks.",
                name: "Farah Siddiqui",
                role: "Operations Lead, Meridian Academy (Illustrative)",
              },
            ].map((t) => (
              <figure key={t.name} className="vhq-card flex flex-col justify-between p-6">
                <blockquote className="text-sm leading-relaxed text-foreground">
                  &ldquo;{t.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-5 border-t border-border pt-4">
                  <div className="text-sm font-semibold text-foreground">{t.name}</div>
                  <div className="text-xs text-muted-foreground">{t.role}</div>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="border-t border-border bg-surface/50 py-20">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-center text-3xl font-semibold tracking-[-0.03em]">
              Frequently asked questions
            </h2>
            <div className="mt-10 space-y-3">
              {FAQS.map((item, idx) => {
                const open = openFaq === idx;
                return (
                  <div key={item.q} className="vhq-card overflow-hidden">
                    <h3 className="m-0">
                      <button
                        type="button"
                        aria-expanded={open}
                        onClick={() => setOpenFaq(open ? null : idx)}
                        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-foreground transition-colors hover:bg-[#F7F8FC] dark:hover:bg-[#1B243B] cursor-pointer"
                      >
                        <span>{item.q}</span>
                        <ChevronDown
                          className={cn(
                            "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200",
                            open && "rotate-180"
                          )}
                          aria-hidden="true"
                        />
                      </button>
                    </h3>
                    <AnimatePresence initial={false}>
                      {open && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <p className="border-t border-border px-5 py-4 text-xs leading-relaxed text-muted-foreground">
                            {item.a}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* CONTACT */}
        <section id="contact" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="grid gap-10 overflow-hidden rounded-3xl border border-border bg-surface p-6 shadow-[var(--vhq-shadow-md)] sm:p-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <Badge variant="primary" className="mb-3">
                Get in touch
              </Badge>
              <h2 className="text-3xl font-semibold tracking-[-0.03em]">
                Ready to modernize your institute?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Request a personalized walkthrough or ask about migrating your existing student records and fee structures.
              </p>
              <div className="mt-8 space-y-3 text-xs text-muted-foreground">
                <p>Response time: under 1 business day</p>
                <p>Deployment: Self-hosted or managed Supabase PostgreSQL</p>
                <p>Demo access: Explore immediately via Login</p>
              </div>
            </div>
            <form onSubmit={handleContactSubmit} className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              <Field label="Full name" htmlFor="contact-name" required>
                <Input
                  id="contact-name"
                  name="name"
                  autoComplete="name"
                  required
                  value={contactForm.name}
                  onChange={(e) => setContactForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Dr. Rajesh Kulkarni"
                />
              </Field>
              <Field label="Work email" htmlFor="contact-email" required>
                <Input
                  id="contact-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={contactForm.email}
                  onChange={(e) => setContactForm((p) => ({ ...p, email: e.target.value }))}
                  placeholder="director@yourinstitute.edu"
                />
              </Field>
              <Field label="Institute name" htmlFor="contact-inst" required>
                <Input
                  id="contact-inst"
                  name="instituteName"
                  required
                  value={contactForm.instituteName}
                  onChange={(e) => setContactForm((p) => ({ ...p, instituteName: e.target.value }))}
                  placeholder="Horizon Coaching Academy"
                />
              </Field>
              <Field label="Student strength" htmlFor="contact-size" required>
                <Select
                  id="contact-size"
                  value={contactForm.studentCount}
                  onChange={(e) => setContactForm((p) => ({ ...p, studentCount: e.target.value }))}
                >
                  <option>Under 100 students</option>
                  <option>100-500 students</option>
                  <option>500-2,000 students</option>
                  <option>2,000+ students (Multi-branch)</option>
                </Select>
              </Field>
              <Field label="How can we help?" htmlFor="contact-msg" required className="sm:col-span-2">
                <Textarea
                  id="contact-msg"
                  name="message"
                  required
                  minLength={10}
                  value={contactForm.message}
                  onChange={(e) => setContactForm((p) => ({ ...p, message: e.target.value }))}
                  placeholder="Tell us about your batches, branches, or timeline..."
                />
              </Field>
              <div className="sm:col-span-2">
                <Button type="submit" size="lg" disabled={contactSubmitting} className="w-full sm:w-auto">
                  {contactSubmitting ? "Sending inquiry..." : "Request Demo Walkthrough"}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </form>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-border bg-surface py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-4">
            <div className="md:col-span-2">
              <VidyaHQLogo showTagline />
              <p className="mt-4 max-w-sm text-xs leading-relaxed text-muted-foreground">
                Smarter Institute Management. Better Learning Outcomes. Built for modern coaching institutes, schools, and academies.
              </p>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                Product
              </h4>
              <ul className="mt-3 space-y-2 text-xs text-muted-foreground">
                <li><a href="#features" className="hover:text-foreground">Features</a></li>
                <li><a href="#preview" className="hover:text-foreground">Interactive Preview</a></li>
                <li><a href="#solutions" className="hover:text-foreground">Solutions</a></li>
                <li><a href="#pricing" className="hover:text-foreground">Pricing</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                Account
              </h4>
              <ul className="mt-3 space-y-2 text-xs text-muted-foreground">
                <li><Link href="/login" className="hover:text-foreground">Login</Link></li>
                <li><Link href="/register" className="hover:text-foreground">Start Free Trial</Link></li>
                <li><Link href="/forgot-password" className="hover:text-foreground">Reset Password</Link></li>
                <li><a href="#contact" className="hover:text-foreground">Contact</a></li>
              </ul>
            </div>
          </div>
          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-border pt-6 text-[11px] text-muted-foreground sm:flex-row">
            <p>© 2026 VidyaHQ. All rights reserved. Original product design & architecture.</p>
            <p>Statistics, pricing, and testimonials on this page are illustrative examples.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
