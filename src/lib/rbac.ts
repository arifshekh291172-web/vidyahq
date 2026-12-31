import type { UserRole } from "@/lib/types";

export const ROLE_LABELS: Record<UserRole, string> = {
  owner: "Institute Owner",
  manager: "Manager",
  teacher: "Teacher",
  student: "Student",
};

export const ROLE_BADGE_STYLES: Record<UserRole, string> = {
  owner: "bg-[#635BFF]/10 text-[#4f46e5] dark:text-[#a5b4fc] border-[#635BFF]/20",
  manager: "bg-[#8B5CF6]/10 text-[#7c3aed] dark:text-[#c4b5fd] border-[#8B5CF6]/20",
  teacher: "bg-[#22C7A9]/10 text-[#0f766e] dark:text-[#5eead4] border-[#22C7A9]/25",
  student: "bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20",
};

export type Permission =
  | "dashboard:admin"
  | "students:read"
  | "students:write"
  | "students:delete"
  | "teachers:read"
  | "teachers:write"
  | "batches:read"
  | "batches:write"
  | "attendance:read"
  | "attendance:write"
  | "fees:read"
  | "fees:write"
  | "exams:read"
  | "exams:write"
  | "exams:marks"
  | "materials:read"
  | "materials:write"
  | "timetable:read"
  | "timetable:write"
  | "notices:read"
  | "notices:write"
  | "communication:read"
  | "communication:write"
  | "reports:read"
  | "staff:read"
  | "staff:write"
  | "settings:institute"
  | "settings:admin";

const ROLE_PERMISSIONS: Record<UserRole, Set<Permission>> = {
  owner: new Set<Permission>([
    "dashboard:admin",
    "students:read",
    "students:write",
    "students:delete",
    "teachers:read",
    "teachers:write",
    "batches:read",
    "batches:write",
    "attendance:read",
    "attendance:write",
    "fees:read",
    "fees:write",
    "exams:read",
    "exams:write",
    "exams:marks",
    "materials:read",
    "materials:write",
    "timetable:read",
    "timetable:write",
    "notices:read",
    "notices:write",
    "communication:read",
    "communication:write",
    "reports:read",
    "staff:read",
    "staff:write",
    "settings:institute",
    "settings:admin",
  ]),
  manager: new Set<Permission>([
    "dashboard:admin",
    "students:read",
    "students:write",
    "students:delete",
    "teachers:read",
    "teachers:write",
    "batches:read",
    "batches:write",
    "attendance:read",
    "attendance:write",
    "fees:read",
    "fees:write",
    "exams:read",
    "exams:write",
    "exams:marks",
    "materials:read",
    "materials:write",
    "timetable:read",
    "timetable:write",
    "notices:read",
    "notices:write",
    "communication:read",
    "communication:write",
    "reports:read",
    "staff:read",
  ]),
  teacher: new Set<Permission>([
    "students:read",
    "batches:read",
    "attendance:read",
    "attendance:write",
    "exams:read",
    "exams:marks",
    "materials:read",
    "materials:write",
    "timetable:read",
    "notices:read",
    "notices:write",
    "communication:read",
    "communication:write",
  ]),
  student: new Set<Permission>([
    "attendance:read",
    "fees:read",
    "exams:read",
    "materials:read",
    "timetable:read",
    "notices:read",
  ]),
};

export function hasPermission(role: UserRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.has(permission) ?? false;
}

export interface NavItem {
  label: string;
  href: string;
  icon: string;
  roles: UserRole[];
  mobilePrimary?: boolean;
}

export const SIDEBAR_NAV: NavItem[] = [
  { label: "Overview", href: "/dashboard", icon: "LayoutDashboard", roles: ["owner", "manager", "teacher", "student"], mobilePrimary: true },
  { label: "My Profile", href: "/dashboard/profile", icon: "UserCircle", roles: ["student"] },
  { label: "Students", href: "/dashboard/students", icon: "Users", roles: ["owner", "manager", "teacher"], mobilePrimary: true },
  { label: "Teachers", href: "/dashboard/teachers", icon: "GraduationCap", roles: ["owner", "manager"] },
  { label: "Batches", href: "/dashboard/batches", icon: "Layers", roles: ["owner", "manager", "teacher"] },
  { label: "Attendance", href: "/dashboard/attendance", icon: "CalendarCheck", roles: ["owner", "manager", "teacher", "student"], mobilePrimary: true },
  { label: "Fees & Payments", href: "/dashboard/fees", icon: "CreditCard", roles: ["owner", "manager", "student"], mobilePrimary: true },
  { label: "Examinations", href: "/dashboard/exams", icon: "ClipboardList", roles: ["owner", "manager", "teacher", "student"] },
  { label: "Results", href: "/dashboard/results", icon: "Award", roles: ["student", "owner", "manager", "teacher"] },
  { label: "Study Materials", href: "/dashboard/materials", icon: "BookOpen", roles: ["owner", "manager", "teacher", "student"] },
  { label: "Timetable", href: "/dashboard/timetable", icon: "CalendarDays", roles: ["owner", "manager", "teacher", "student"] },
  { label: "Notices", href: "/dashboard/notices", icon: "Megaphone", roles: ["owner", "manager", "teacher", "student"] },
  { label: "Communication", href: "/dashboard/communication", icon: "MessageSquare", roles: ["owner", "manager", "teacher"] },
  { label: "Reports", href: "/dashboard/reports", icon: "BarChart3", roles: ["owner", "manager"] },
  { label: "Staff & Payroll", href: "/dashboard/staff", icon: "Briefcase", roles: ["owner", "manager"] },
  { label: "Settings", href: "/dashboard/settings", icon: "Settings", roles: ["owner", "manager", "teacher", "student"], mobilePrimary: true },
];

export function getNavForRole(role: UserRole): NavItem[] {
  return SIDEBAR_NAV.filter((item) => item.roles.includes(role)).map((item) => {
    if (role === "student") {
      if (item.href === "/dashboard/attendance") return { ...item, label: "My Attendance" };
      if (item.href === "/dashboard/fees") return { ...item, label: "My Fees" };
      if (item.href === "/dashboard/exams") return { ...item, label: "My Examinations" };
      if (item.href === "/dashboard") return { ...item, label: "Dashboard" };
    }
    return item;
  });
}

export function canAccessRoute(role: UserRole, pathname: string): boolean {
  if (pathname === "/dashboard" || pathname === "/dashboard/settings" || pathname === "/dashboard/profile") {
    return true;
  }
  const matched = SIDEBAR_NAV.find(
    (item) => item.href !== "/dashboard" && (pathname === item.href || pathname.startsWith(`${item.href}/`))
  );
  if (!matched) return true;
  return matched.roles.includes(role);
}
