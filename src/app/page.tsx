import { readDb } from "@/lib/db";
import { LandingPage } from "@/components/marketing/landing-page";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const db = readDb();
  return (
    <LandingPage
      institute={{
        name: db.institute.name,
        tagline: db.institute.tagline,
        city: db.institute.city,
        state: db.institute.state,
        address: db.institute.address,
        phone: db.institute.phone,
        email: db.institute.email,
        academicYear: db.institute.academicYear,
        studentCount: db.students.length,
        teacherCount: db.teachers.filter((t) => t.status === "active").length,
        batchCount: db.batches.filter((b) => b.status === "active").length,
      }}
    />
  );
}
