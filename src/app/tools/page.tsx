import type { Metadata } from "next";
import { readDb } from "@/lib/db";
import { StudentToolsClient } from "@/components/tools/student-tools-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Free Student Calculators: Percentage, 75% Attendance, CGPA & Exam Countdown",
  description:
    "Free instant online calculators for students: subject percentage & grade calculator, 75% attendance target calculator, CBSE CGPA converter, and exam countdown planner.",
  alternates: { canonical: "/tools" },
  keywords: [
    "percentage calculator for students",
    "75 percent attendance calculator",
    "CGPA to percentage calculator",
    "exam countdown planner",
    "grade calculator India",
  ],
};

export default function ToolsPage() {
  const db = readDb();
  return <StudentToolsClient instituteName={db.institute.name} />;
}

