"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import * as Popover from "@radix-ui/react-popover";
import * as Tooltip from "@radix-ui/react-tooltip";
import { toast } from "sonner";
import {
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Briefcase,
  CalendarCheck,
  CalendarDays,
  ChevronRight,
  ClipboardList,
  CreditCard,
  GraduationCap,
  HelpCircle,
  Layers,
  LayoutDashboard,
  LogOut,
  Mail,
  Megaphone,
  Menu,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Phone,
  Search,
  Settings,
  ShieldAlert,
  UserCircle,
  Users,
  X,
} from "lucide-react";
import { VidyaHQLogo } from "@/components/brand/logo";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useSession } from "@/components/dashboard/session-context";
import { canAccessRoute, getNavForRole, ROLE_BADGE_STYLES, ROLE_LABELS } from "@/lib/rbac";
import type { Notice, UserRole } from "@/lib/types";
import { cn, formatRelativeTime } from "@/lib/utils";

const ICON_MAP: Record<string, typeof LayoutDashboard> = {
  LayoutDashboard,
  UserCircle,
  Users,
  GraduationCap,
  Layers,
  CalendarCheck,
  CreditCard,
  ClipboardList,
  Award,
  BookOpen,
  CalendarDays,
  Megaphone,
  MessageSquare,
  BarChart3,
  Briefcase,
  Settings,
};

const ROUTE_LABELS: Record<string, string> = {
  dashboard: "Dashboard",
  students: "Students",
  teachers: "Teachers",
  batches: "Batches",
  attendance: "Attendance",
  fees: "Fees & Payments",
  exams: "Examinations",
  results: "Results",
  materials: "Study Materials",
  timetable: "Timetable",
  notices: "Notices",
  communication: "Communication",
  reports: "Reports",
  staff: "Staff & Payroll",
  settings: "Settings",
  profile: "My Profile",
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, appMode, instituteName } = useSession();
  const pathname = usePathname();
  const router = useRouter();

  const [collapsed, setCollapsed] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [helpOpen, setHelpOpen] = React.useState(false);
  const [notices, setNotices] = React.useState<Notice[]>([]);

  const navItems = React.useMemo(() => getNavForRole(user.role), [user.role]);
  const mobileBottomItems = React.useMemo(
    () => navItems.filter((i) => i.mobilePrimary).slice(0, 5),
    [navItems]
  );

  // Load latest notices for notification bell
  React.useEffect(() => {
    fetch("/api/workspace?resource=notices")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.notices) setNotices(d.notices.slice(0, 5));
      })
      .catch(() => {});
  }, [pathname]);

  // Cmd/Ctrl+K global search shortcut
  React.useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const unreadCount = notices.filter((n) => !n.readBy.includes(user.id)).length;

  const segments = pathname.split("/").filter(Boolean);
  const breadcrumbs = segments.map((seg, idx) => ({
    label: ROUTE_LABELS[seg] ?? (seg.length > 14 ? "Details" : seg),
    href: `/${segments.slice(0, idx + 1).join("/")}`,
    isLast: idx === segments.length - 1,
  }));

  const searchResults = navItems.filter((item) =>
    item.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    toast.success("Signed out cleanly.");
    router.push("/login");
    router.refresh();
  }

  async function handleDemoRoleSwitch(role: UserRole) {
    const res = await fetch("/api/auth/demo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    });
    if (!res.ok) {
      toast.error("Role switch unavailable.");
      return;
    }
    toast.success(`Switched Demo view to ${ROLE_LABELS[role]}`);
    router.push("/dashboard");
    router.refresh();
  }

  function isActive(href: string) {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  const sidebarContent = (isMobile = false) => (
    <div className="flex h-full flex-col">
      <div
        className={cn(
          "flex h-16 shrink-0 items-center border-b border-border px-4",
          collapsed && !isMobile ? "justify-center px-2" : "justify-between"
        )}
      >
        <Link href="/dashboard" className="min-w-0">
          <VidyaHQLogo
            size="sm"
            showText={!(collapsed && !isMobile)}
          />
        </Link>
        {isMobile ? (
          <Button
            variant="ghost"
            size="icon"
            aria-label="Close navigation menu"
            onClick={() => setMobileOpen(false)}
          >
            <X className="h-4 w-4" />
          </Button>
        ) : (
          !collapsed && (
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              aria-label="Collapse sidebar"
              onClick={() => setCollapsed(true)}
            >
              <PanelLeftClose className="h-4 w-4" />
            </Button>
          )
        )}
      </div>

      {collapsed && !isMobile && (
        <div className="flex justify-center border-b border-border py-2">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            aria-label="Expand sidebar"
            onClick={() => setCollapsed(false)}
          >
            <PanelLeftOpen className="h-4 w-4" />
          </Button>
        </div>
      )}

      {!(collapsed && !isMobile) && (
        <div className="px-3 pt-3 pb-1">
          <div className="rounded-xl border border-border bg-[#F7F8FC] px-3 py-2 dark:bg-[#111728]">
            <div className="truncate text-xs font-semibold text-foreground">
              {instituteName}
            </div>
            <div className="mt-1 flex items-center gap-1.5">
              <span
                className={cn(
                  "inline-flex rounded-full border px-2 py-0.5 text-[10px] font-medium",
                  ROLE_BADGE_STYLES[user.role]
                )}
              >
                {ROLE_LABELS[user.role]}
              </span>
            </div>
          </div>
        </div>
      )}

      <nav
        aria-label="Sidebar navigation"
        className="flex-1 overflow-y-auto px-2.5 py-3 space-y-0.5"
      >
        {navItems.map((item) => {
          const Icon = ICON_MAP[item.icon] ?? LayoutDashboard;
          const active = isActive(item.href);
          const linkNode = (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => isMobile && setMobileOpen(false)}
              className={cn(
                "group relative flex items-center gap-3 rounded-[10px] px-3 py-2 text-[13px] font-medium transition-all",
                active
                  ? "text-primary dark:text-[#C7D2FE]"
                  : "text-muted-foreground hover:bg-[#F2F4FA] hover:text-foreground dark:hover:bg-[#1B243B]",
                collapsed && !isMobile && "justify-center px-0"
              )}
            >
              {active && (
                <motion.span
                  layoutId={isMobile ? "sidebar-active-mobile" : "sidebar-active-desktop"}
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  aria-hidden="true"
                  className="absolute inset-0 -z-10 rounded-[10px] bg-primary/10 dark:bg-primary/20"
                />
              )}
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-primary"
                />
              )}
              <Icon
                className={cn(
                  "h-[17px] w-[17px] shrink-0",
                  active ? "text-primary dark:text-[#A5B4FC]" : "text-muted-foreground group-hover:text-foreground"
                )}
                aria-hidden="true"
              />
              {!(collapsed && !isMobile) && <span className="truncate">{item.label}</span>}
            </Link>
          );

          if (collapsed && !isMobile) {
            return (
              <Tooltip.Root key={item.href}>
                <Tooltip.Trigger asChild>{linkNode}</Tooltip.Trigger>
                <Tooltip.Portal>
                  <Tooltip.Content
                    side="right"
                    sideOffset={8}
                    className="z-50 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs font-medium text-foreground shadow-lg"
                  >
                    {item.label}
                  </Tooltip.Content>
                </Tooltip.Portal>
              </Tooltip.Root>
            );
          }
          return linkNode;
        })}
      </nav>

      <div className="shrink-0 border-t border-border p-3">
        {!(collapsed && !isMobile) && appMode === "demo" && (
          <div className="mb-2.5 rounded-xl border border-primary/20 bg-primary/8 px-3 py-2 text-[11px] text-primary dark:text-[#C7D2FE]">
            <div className="flex items-center gap-1.5 font-semibold">
              <ShieldAlert className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Local Private Mode
            </div>
            <p className="mt-0.5 text-[10px] opacity-85">
              Connect Supabase anytime for cloud sync.
            </p>
          </div>
        )}
        <button
          type="button"
          onClick={handleLogout}
          className={cn(
            "flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400 cursor-pointer",
            collapsed && !isMobile && "justify-center px-0"
          )}
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          {!(collapsed && !isMobile) && <span>Sign out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full max-w-full overflow-x-clip bg-background text-foreground">
      {/* Desktop sidebar */}
      <aside
        className={cn(
          "no-print hidden shrink-0 border-r border-border bg-surface transition-[width] duration-200 lg:sticky lg:top-0 lg:block lg:h-screen",
          collapsed ? "lg:w-[72px]" : "lg:w-[252px]"
        )}
      >
        {sidebarContent(false)}
      </aside>

      {/* Mobile slide-over drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0 bg-[#0B1020]/55 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 340, damping: 32 }}
              className="relative z-10 h-full w-[280px] max-w-[85vw] border-r border-border bg-surface shadow-2xl"
            >
              {sidebarContent(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky top header */}
        <header className="no-print sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border bg-surface/90 backdrop-blur-md supports-[backdrop-filter]:bg-surface/82 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              aria-label="Open navigation menu"
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </Button>

            {/* Breadcrumbs */}
            <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-1.5 text-xs sm:flex">
              {breadcrumbs.map((crumb, idx) => (
                <React.Fragment key={crumb.href}>
                  {idx > 0 && (
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground/60" aria-hidden="true" />
                  )}
                  {crumb.isLast ? (
                    <span className="truncate font-semibold text-foreground">{crumb.label}</span>
                  ) : (
                    <Link
                      href={crumb.href}
                      className="truncate text-muted-foreground hover:text-foreground"
                    >
                      {crumb.label}
                    </Link>
                  )}
                </React.Fragment>
              ))}
            </nav>
            <div className="sm:hidden">
              <VidyaHQLogo size="sm" />
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Global search trigger */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex h-9 items-center gap-2 rounded-[10px] border border-border bg-surface px-2.5 text-xs text-muted-foreground transition-colors hover:border-[#C5CDD9] hover:text-foreground sm:w-52 sm:px-3 dark:hover:border-[#3A476B] cursor-pointer"
              aria-label="Global search"
            >
              <Search className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden flex-1 text-left sm:inline">Search workspace...</span>
              <kbd className="hidden rounded border border-border bg-[#F1F3FA] px-1.5 py-0.5 font-mono text-[10px] sm:inline dark:bg-[#1E2740]">
                ⌘K
              </kbd>
            </button>

            {/* Notifications popover */}
            <Popover.Root>
              <Popover.Trigger asChild>
                <Button variant="ghost" size="icon" className="relative" aria-label="Notifications">
                  <Bell className="h-4 w-4" aria-hidden="true" />
                  {unreadCount > 0 && (
                    <span
                      aria-hidden="true"
                      className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#EF4444] ring-2 ring-surface"
                    />
                  )}
                </Button>
              </Popover.Trigger>
              <Popover.Portal>
                <Popover.Content
                  align="end"
                  sideOffset={8}
                  className="z-50 w-80 overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl"
                >
                  <div className="flex items-center justify-between border-b border-border px-4 py-3">
                    <span className="text-xs font-semibold text-foreground">Notifications</span>
                    <Badge variant="primary">{unreadCount} unread</Badge>
                  </div>
                  <div className="max-h-72 divide-y divide-border overflow-y-auto">
                    {notices.length === 0 ? (
                      <div className="p-6 text-center text-xs text-muted-foreground">
                        All caught up.
                      </div>
                    ) : (
                      notices.map((n) => (
                        <Link
                          key={n.id}
                          href="/dashboard/notices"
                          className="block px-4 py-3 transition-colors hover:bg-[#F7F8FC] dark:hover:bg-[#1B243B]"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate text-xs font-medium text-foreground">
                              {n.title}
                            </span>
                            <span className="shrink-0 text-[10px] text-muted-foreground">
                              {formatRelativeTime(n.createdAt)}
                            </span>
                          </div>
                          <p className="mt-1 line-clamp-2 text-[11px] text-muted-foreground">
                            {n.content}
                          </p>
                        </Link>
                      ))
                    )}
                  </div>
                  <div className="border-t border-border p-2">
                    <Link
                      href="/dashboard/notices"
                      className="block rounded-lg py-1.5 text-center text-xs font-medium text-primary hover:bg-primary/5"
                    >
                      Open Notice Board
                    </Link>
                  </div>
                </Popover.Content>
              </Popover.Portal>
            </Popover.Root>

            <Button
              variant="ghost"
              size="icon"
              aria-label="Help and shortcuts"
              className="hidden sm:inline-flex"
              onClick={() => setHelpOpen(true)}
            >
              <HelpCircle className="h-4 w-4" aria-hidden="true" />
            </Button>

            <ThemeToggle />

            {/* User profile dropdown */}
            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <button
                  type="button"
                  className="flex items-center gap-2 rounded-full border border-transparent p-0.5 pr-2 transition-colors hover:border-border hover:bg-surface cursor-pointer"
                  aria-label="User profile menu"
                >
                  <Avatar name={user.name} color={user.avatarColor} size="sm" />
                  <span className="hidden max-w-[110px] truncate text-xs font-medium text-foreground md:inline">
                    {user.name}
                  </span>
                </button>
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content
                  align="end"
                  sideOffset={8}
                  className="z-50 w-60 rounded-2xl border border-border bg-surface p-1.5 shadow-2xl"
                >
                  <div className="border-b border-border px-3 py-2.5">
                    <div className="truncate text-xs font-semibold text-foreground">{user.name}</div>
                    <div className="truncate text-[11px] text-muted-foreground">{user.email}</div>
                    <Badge variant="primary" className="mt-1.5">
                      {ROLE_LABELS[user.role]}
                    </Badge>
                  </div>
                  <div className="py-1">
                    <DropdownMenu.Item asChild>
                      <Link
                        href="/dashboard/profile"
                        className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-xs text-foreground outline-none hover:bg-[#F2F4FA] dark:hover:bg-[#1B243B]"
                      >
                        <UserCircle className="h-3.5 w-3.5 text-muted-foreground" />
                        Profile
                      </Link>
                    </DropdownMenu.Item>
                    <DropdownMenu.Item asChild>
                      <Link
                        href="/dashboard/settings"
                        className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-xs text-foreground outline-none hover:bg-[#F2F4FA] dark:hover:bg-[#1B243B]"
                      >
                        <Settings className="h-3.5 w-3.5 text-muted-foreground" />
                        Settings
                      </Link>
                    </DropdownMenu.Item>
                  </div>

                  {appMode === "demo" && (
                    <div className="border-t border-border py-1">
                      <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Switch Role View
                      </div>
                      {(["owner", "manager", "teacher", "student"] as UserRole[]).map((r) => (
                        <DropdownMenu.Item
                          key={r}
                          onSelect={() => handleDemoRoleSwitch(r)}
                          className={cn(
                            "flex cursor-pointer items-center justify-between rounded-lg px-3 py-1.5 text-xs outline-none hover:bg-[#F2F4FA] dark:hover:bg-[#1B243B]",
                            user.role === r && "font-semibold text-primary"
                          )}
                        >
                          <span>{ROLE_LABELS[r]}</span>
                          {user.role === r && <span className="text-[10px]">Active</span>}
                        </DropdownMenu.Item>
                      ))}
                    </div>
                  )}

                  <div className="border-t border-border pt-1">
                    <DropdownMenu.Item
                      onSelect={handleLogout}
                      className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-red-600 outline-none hover:bg-red-500/10 dark:text-red-400"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Sign out
                    </DropdownMenu.Item>
                  </div>
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          </div>
        </header>

        {/* Page content */}
        <main
          id="main-content"
          className="w-full min-w-0 flex-1 px-3.5 py-5 pb-28 sm:px-6 sm:py-6 lg:px-8 lg:pb-10"
        >
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto w-full min-w-0 max-w-[1440px]"
          >
            {canAccessRoute(user.role, pathname) ? (
              children
            ) : (
              <div className="vhq-card mx-auto my-12 max-w-md p-8 text-center">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-500/10 text-red-600 dark:text-red-400">
                  <ShieldAlert className="h-6 w-6" aria-hidden="true" />
                </div>
                <h1 className="text-lg font-semibold text-foreground">Access Restricted</h1>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                  Your current role ({ROLE_LABELS[user.role]}) does not have permission to view this section.
                </p>
                <Button asChild size="sm" className="mt-5">
                  <Link href="/dashboard">Return to Dashboard</Link>
                </Button>
              </div>
            )}
          </motion.div>

          {/* Developer credit & support strip (hidden when printing receipts/report cards) */}
          <footer className="no-print mx-auto mt-10 w-full min-w-0 max-w-[1440px]">
            <div className="flex flex-col items-start justify-between gap-2.5 rounded-2xl border border-border bg-surface/85 px-4 py-3 text-xs backdrop-blur-md sm:flex-row sm:items-center">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-muted-foreground">
                <span className="font-medium text-foreground">Developed by Arif Shekh</span>
                <span aria-hidden="true" className="hidden sm:inline">·</span>
                <span>Institute Portal Support</span>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                <a
                  href="tel:+917900192766"
                  className="inline-flex items-center gap-1.5 font-medium text-foreground transition-colors hover:text-primary"
                >
                  <Phone className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  <span className="tabular-nums">7900192766</span>
                </a>
                <a
                  href="mailto:arifshekh291172@gmail.com"
                  className="inline-flex items-center gap-1.5 break-all font-medium text-foreground transition-colors hover:text-primary"
                >
                  <Mail className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                  <span>arifshekh291172@gmail.com</span>
                </a>
              </div>
            </div>
          </footer>
        </main>
      </div>

      {/* Mobile bottom navigation bar */}
      <nav
        aria-label="Mobile navigation"
        className="no-print safe-bottom fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-border bg-surface/95 backdrop-blur-md px-1 pt-1.5 shadow-[0_-4px_20px_-8px_rgba(23,32,51,0.12)] lg:hidden"
      >
        {mobileBottomItems.map((item) => {
          const Icon = ICON_MAP[item.icon] ?? LayoutDashboard;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative flex min-w-[56px] flex-col items-center gap-0.5 rounded-xl px-2 py-1.5 text-[10px] font-medium transition-colors",
                active ? "text-primary" : "text-muted-foreground"
              )}
            >
              {active && (
                <motion.span
                  layoutId="mobile-bottom-indicator"
                  transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  aria-hidden="true"
                  className="absolute inset-0 -z-10 rounded-xl bg-primary/10"
                />
              )}
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span className="max-w-[62px] truncate">{item.label.replace(" & Payments", "").replace("My ", "")}</span>
            </Link>
          );
        })}
      </nav>

      {/* Global Search modal */}
      <Modal
        open={searchOpen}
        onOpenChange={setSearchOpen}
        title="Quick Jump & Search"
        description="Navigate instantly to any module permitted for your role."
        size="md"
      >
        <div className="space-y-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Jump to students, attendance, fees, reports..."
              className="h-11 w-full rounded-xl border border-border bg-background pl-10 pr-4 text-sm text-foreground focus-visible:border-primary focus-visible:outline-none"
            />
          </div>
          <div className="max-h-72 space-y-1 overflow-y-auto">
            {searchResults.length === 0 ? (
              <p className="py-6 text-center text-xs text-muted-foreground">
                No matching modules found.
              </p>
            ) : (
              searchResults.map((item) => {
                const Icon = ICON_MAP[item.icon] ?? LayoutDashboard;
                return (
                  <button
                    key={item.href}
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      setSearchQuery("");
                      router.push(item.href);
                    }}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm transition-colors hover:bg-[#F2F4FA] dark:hover:bg-[#1B243B] cursor-pointer"
                  >
                    <span className="flex items-center gap-3 font-medium text-foreground">
                      <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
                      {item.label}
                    </span>
                    <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                  </button>
                );
              })
            )}
          </div>
        </div>
      </Modal>

      {/* Help modal */}
      <Modal
        open={helpOpen}
        onOpenChange={setHelpOpen}
        title="VidyaHQ Help & Shortcuts"
        size="sm"
      >
        <div className="space-y-4 text-xs leading-relaxed text-muted-foreground">
          <div className="flex items-center justify-between rounded-xl border border-border p-3">
            <span className="font-medium text-foreground">Quick Jump / Search</span>
            <kbd className="rounded border border-border bg-[#F1F3FA] px-2 py-0.5 font-mono text-[11px] text-foreground dark:bg-[#1E2740]">
              Ctrl / ⌘ + K
            </kbd>
          </div>
          <p>
            Use the theme switcher in the header to toggle between crisp light and obsidian dark modes. Tables and reports include CSV export and print-ready PDF views.
          </p>
          <p>
            In Demo Mode, you can switch freely between Owner, Manager, Teacher, and Student portals from your profile menu in the top right.
          </p>
        </div>
      </Modal>
    </div>
  );
}
