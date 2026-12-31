import type { DatabaseState, AttendanceRecord, FeeInvoice, PaymentRecord, ExamMark } from "@/lib/types";
import { hashPassword } from "@/lib/auth";

const INSTITUTE_ID = "inst_apex_demo";

function isoDaysAgo(days: number, hour = 10, min = 0): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, min, 0, 0);
  return d.toISOString();
}

function dateDaysOffset(daysOffset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return d.toISOString().slice(0, 10);
}

const AVATAR_COLORS = [
  "#635BFF",
  "#8B5CF6",
  "#22C7A9",
  "#3B82F6",
  "#F59E0B",
  "#EC4899",
  "#14B8A6",
  "#6366F1",
];

export function createSeedDatabase(): DatabaseState {
  const demoPasswordHash = hashPassword("VidyaHQ@2026");

  const teachers = [
    {
      id: "tch_01",
      instituteId: INSTITUTE_ID,
      employeeCode: "FAC-101",
      name: "Dr. Arvind Kulkarni",
      email: "teacher@vidyahq.demo",
      phone: "+91 98201 44120",
      subjects: ["Physics", "Applied Mechanics"],
      qualification: "Ph.D. Physics, IIT Bombay",
      experienceYears: 12,
      joiningDate: "2021-06-01",
      monthlySalary: 95000,
      status: "active" as const,
      attendanceRate: 98,
      performanceScore: 4.9,
      avatarColor: "#635BFF",
      bio: "Lead Physics mentor specializing in JEE Advanced mechanics, electrodynamics, and concept labs.",
    },
    {
      id: "tch_02",
      instituteId: INSTITUTE_ID,
      employeeCode: "FAC-102",
      name: "Prof. Meera Nair",
      email: "meera.nair@vidyahq.demo",
      phone: "+91 98201 44121",
      subjects: ["Mathematics", "Calculus"],
      qualification: "M.Sc. Mathematics, IISc Bengaluru",
      experienceYears: 9,
      joiningDate: "2022-04-15",
      monthlySalary: 82000,
      status: "active" as const,
      attendanceRate: 96,
      performanceScore: 4.8,
      avatarColor: "#8B5CF6",
      bio: "Known for visual calculus problem-solving frameworks and Olympiad coaching.",
    },
    {
      id: "tch_03",
      instituteId: INSTITUTE_ID,
      employeeCode: "FAC-103",
      name: "Dr. Kavita Deshmukh",
      email: "kavita.d@vidyahq.demo",
      phone: "+91 98201 44122",
      subjects: ["Chemistry", "Organic Chemistry"],
      qualification: "Ph.D. Organic Chemistry, Pune University",
      experienceYears: 10,
      joiningDate: "2021-08-10",
      monthlySalary: 86000,
      status: "active" as const,
      attendanceRate: 95,
      performanceScore: 4.7,
      avatarColor: "#22C7A9",
      bio: "Transforms organic reaction mechanisms into memorable visual maps for NEET & JEE cohorts.",
    },
    {
      id: "tch_04",
      instituteId: INSTITUTE_ID,
      employeeCode: "FAC-104",
      name: "Dr. Rohan Chatterjee",
      email: "rohan.c@vidyahq.demo",
      phone: "+91 98201 44123",
      subjects: ["Biology", "Human Physiology"],
      qualification: "MD, AIIMS Delhi",
      experienceYears: 7,
      joiningDate: "2023-01-12",
      monthlySalary: 78000,
      status: "active" as const,
      attendanceRate: 94,
      performanceScore: 4.8,
      avatarColor: "#3B82F6",
      bio: "NEET Biology head mentor combining clinical context with NCERT mastery.",
    },
    {
      id: "tch_05",
      instituteId: INSTITUTE_ID,
      employeeCode: "FAC-105",
      name: "Sneha Verma",
      email: "sneha.v@vidyahq.demo",
      phone: "+91 98201 44124",
      subjects: ["English", "Verbal Reasoning"],
      qualification: "M.A. English Literature, Delhi University",
      experienceYears: 6,
      joiningDate: "2023-06-05",
      monthlySalary: 60000,
      status: "active" as const,
      attendanceRate: 97,
      performanceScore: 4.6,
      avatarColor: "#EC4899",
      bio: "Guides board students and foundation scholars on writing clarity and comprehension.",
    },
    {
      id: "tch_06",
      instituteId: INSTITUTE_ID,
      employeeCode: "FAC-106",
      name: "Vikramaditya Rao",
      email: "vikram.r@vidyahq.demo",
      phone: "+91 98201 44125",
      subjects: ["Computer Science", "Python & Algorithms"],
      qualification: "M.Tech CS, NIT Surathkal",
      experienceYears: 8,
      joiningDate: "2022-09-01",
      monthlySalary: 75000,
      status: "on_leave" as const,
      attendanceRate: 91,
      performanceScore: 4.5,
      avatarColor: "#F59E0B",
      bio: "Runs CBSE CS lab tracks and introductory competitive programming bootcamps.",
    },
  ];

  const batches = [
    {
      id: "bat_jee_a",
      instituteId: INSTITUTE_ID,
      name: "JEE Pinnacle 2027",
      code: "JEE-P27",
      program: "Engineering Entrance",
      subjects: ["Physics", "Mathematics", "Chemistry"],
      teacherId: "tch_01",
      schedule: "Mon–Fri · 07:30 AM – 10:30 AM",
      room: "Room 301",
      capacity: 40,
      status: "active" as const,
      startDate: "2026-04-06",
      color: "#635BFF",
      monthlyFee: 8500,
    },
    {
      id: "bat_neet_a",
      instituteId: INSTITUTE_ID,
      name: "NEET Achievers A",
      code: "NEET-A27",
      program: "Medical Entrance",
      subjects: ["Biology", "Physics", "Chemistry"],
      teacherId: "tch_04",
      schedule: "Mon–Fri · 11:00 AM – 02:00 PM",
      room: "Room 204",
      capacity: 35,
      status: "active" as const,
      startDate: "2026-04-13",
      color: "#22C7A9",
      monthlyFee: 8000,
    },
    {
      id: "bat_cbse_12",
      instituteId: INSTITUTE_ID,
      name: "CBSE XII Science",
      code: "CBSE-12S",
      program: "Senior Secondary Board",
      subjects: ["Mathematics", "Physics", "Computer Science", "English"],
      teacherId: "tch_02",
      schedule: "Mon, Wed, Fri · 04:00 PM – 06:30 PM",
      room: "Lab 102",
      capacity: 30,
      status: "active" as const,
      startDate: "2026-04-20",
      color: "#8B5CF6",
      monthlyFee: 5500,
    },
    {
      id: "bat_found_10",
      instituteId: INSTITUTE_ID,
      name: "Foundation X Scholars",
      code: "FND-10",
      program: "Olympiad & Boards",
      subjects: ["Mathematics", "Physics", "Chemistry", "English"],
      teacherId: "tch_03",
      schedule: "Tue, Thu, Sat · 04:30 PM – 06:30 PM",
      room: "Room 105",
      capacity: 32,
      status: "active" as const,
      startDate: "2026-05-04",
      color: "#3B82F6",
      monthlyFee: 4500,
    },
    {
      id: "bat_cs_boot",
      instituteId: INSTITUTE_ID,
      name: "Applied CS & AI Cohort",
      code: "CS-AI26",
      program: "Skill Acceleration",
      subjects: ["Computer Science", "Mathematics"],
      teacherId: "tch_06",
      schedule: "Sat–Sun · 10:00 AM – 01:00 PM",
      room: "Innovation Studio",
      capacity: 24,
      status: "active" as const,
      startDate: "2026-06-01",
      color: "#F59E0B",
      monthlyFee: 6000,
    },
  ];

  const rawStudents: Array<[string, string, string, "Male" | "Female" | "Other", string, string]> = [
    ["Aarav Sharma", "student@vidyahq.demo", "bat_jee_a", "Male", "Rajesh Sharma", "+91 98111 10001"],
    ["Ananya Iyer", "ananya.iyer@example.edu", "bat_jee_a", "Female", "Suresh Iyer", "+91 98111 10002"],
    ["Vihaan Mehta", "vihaan.m@example.edu", "bat_jee_a", "Male", "Deepak Mehta", "+91 98111 10003"],
    ["Diya Kapoor", "diya.k@example.edu", "bat_jee_a", "Female", "Ritu Kapoor", "+91 98111 10004"],
    ["Kabir Malhotra", "kabir.m@example.edu", "bat_jee_a", "Male", "Sanjay Malhotra", "+91 98111 10005"],
    ["Ishita Bansal", "ishita.b@example.edu", "bat_jee_a", "Female", "Nitin Bansal", "+91 98111 10006"],
    ["Reyaansh Joshi", "reyaansh.j@example.edu", "bat_neet_a", "Male", "Manish Joshi", "+91 98111 10007"],
    ["Myra Sengupta", "myra.s@example.edu", "bat_neet_a", "Female", "Arun Sengupta", "+91 98111 10008"],
    ["Aditi Reddy", "aditi.r@example.edu", "bat_neet_a", "Female", "Venkat Reddy", "+91 98111 10009"],
    ["Arjun Nair", "arjun.n@example.edu", "bat_neet_a", "Male", "Prakash Nair", "+91 98111 10010"],
    ["Saanvi Patil", "saanvi.p@example.edu", "bat_neet_a", "Female", "Kiran Patil", "+91 98111 10011"],
    ["Devansh Tiwari", "devansh.t@example.edu", "bat_neet_a", "Male", "Ashok Tiwari", "+91 98111 10012"],
    ["Kiara Singh", "kiara.s@example.edu", "bat_cbse_12", "Female", "Harpreet Singh", "+91 98111 10013"],
    ["Siddharth Gupta", "siddharth.g@example.edu", "bat_cbse_12", "Male", "Anil Gupta", "+91 98111 10014"],
    ["Naina Bhatia", "naina.b@example.edu", "bat_cbse_12", "Female", "Pooja Bhatia", "+91 98111 10015"],
    ["Pranav Menon", "pranav.m@example.edu", "bat_cbse_12", "Male", "Gopal Menon", "+91 98111 10016"],
    ["Tanvi Deshpande", "tanvi.d@example.edu", "bat_cbse_12", "Female", "Shirish Deshpande", "+91 98111 10017"],
    ["Atharv Saxena", "atharv.s@example.edu", "bat_found_10", "Male", "Vivek Saxena", "+91 98111 10018"],
    ["Rhea Chowdhury", "rhea.c@example.edu", "bat_found_10", "Female", "Sumit Chowdhury", "+91 98111 10019"],
    ["Dhruv Agarwal", "dhruv.a@example.edu", "bat_found_10", "Male", "Pankaj Agarwal", "+91 98111 10020"],
    ["Avni Verma", "avni.v@example.edu", "bat_found_10", "Female", "Sunita Verma", "+91 98111 10021"],
    ["Krishiv Jain", "krishiv.j@example.edu", "bat_cs_boot", "Male", "Amit Jain", "+91 98111 10022"],
    ["Zoya Khan", "zoya.k@example.edu", "bat_cs_boot", "Female", "Imran Khan", "+91 98111 10023"],
    ["Rudra Mishra", "rudra.m@example.edu", "bat_cs_boot", "Male", "Rakesh Mishra", "+91 98111 10024"],
  ];

  const students = rawStudents.map(([name, email, batchId, gender, parentName, parentPhone], idx) => {
    const id = `stu_${String(idx + 1).padStart(2, "0")}`;
    return {
      id,
      instituteId: INSTITUTE_ID,
      studentCode: `VHQ-26-${String(101 + idx)}`,
      name,
      email,
      phone: `+91 98765 ${String(41000 + idx)}`,
      dateOfBirth: `${2008 + (idx % 3)}-${String((idx % 11) + 1).padStart(2, "0")}-${String(((idx * 3) % 27) + 1).padStart(2, "0")}`,
      gender,
      address: `${14 + idx} Residency Enclave, Sector ${5 + (idx % 9)}, Pune`,
      parentName,
      parentPhone,
      parentEmail: `${parentName.toLowerCase().replace(/\s+/g, ".")}@example.edu`,
      batchId,
      admissionDate: `2026-0${4 + (idx % 3)}-${String((idx % 20) + 5).padStart(2, "0")}`,
      status: idx === 16 ? ("inactive" as const) : ("active" as const),
      avatarColor: AVATAR_COLORS[idx % AVATAR_COLORS.length],
      notes: idx % 4 === 0 ? "Merit scholarship recipient (10% tuition waiver)." : "Regular academic progress on track.",
      documents: [
        {
          id: `doc_${idx}_1`,
          name: "Admission_Form_2026.pdf",
          category: "admission" as const,
          sizeLabel: "420 KB",
          uploadedAt: isoDaysAgo(60 - (idx % 20)),
          url: "#document-preview",
        },
        {
          id: `doc_${idx}_2`,
          name: "Previous_Academic_Marksheet.pdf",
          category: "marksheet" as const,
          sizeLabel: "1.1 MB",
          uploadedAt: isoDaysAgo(58 - (idx % 20)),
          url: "#document-preview",
        },
      ],
    };
  });

  // Deterministic attendance over the last 14 days (skipping Sundays)
  const attendance: AttendanceRecord[] = [];
  for (let dOffset = -13; dOffset <= 0; dOffset++) {
    const dt = new Date();
    dt.setDate(dt.getDate() + dOffset);
    if (dt.getDay() === 0) continue; // Sunday holiday
    const dateStr = dt.toISOString().slice(0, 10);
    students.forEach((stu, sIdx) => {
      if (stu.status === "inactive" && dOffset > -5) return;
      const hash = (sIdx * 31 + Math.abs(dOffset) * 17) % 23;
      let status: AttendanceRecord["status"] = "present";
      let remarks = "";
      if (hash === 0 || hash === 11) {
        status = "absent";
        remarks = "Parent notified via alert";
      } else if (hash === 5) {
        status = "late";
        remarks = "Arrived 10 mins late";
      } else if (hash === 19) {
        status = "leave";
        remarks = "Approved medical leave";
      }
      attendance.push({
        id: `att_${stu.id}_${dateStr}`,
        instituteId: INSTITUTE_ID,
        studentId: stu.id,
        batchId: stu.batchId,
        date: dateStr,
        status,
        remarks,
        markedBy: "Dr. Arvind Kulkarni",
        updatedAt: isoDaysAgo(Math.abs(dOffset), 9, 45),
      });
    });
  }

  const feePlans = [
    {
      id: "plan_jee",
      instituteId: INSTITUTE_ID,
      name: "JEE Pinnacle Quarterly Tuition",
      batchId: "bat_jee_a",
      amount: 25500,
      frequency: "quarterly" as const,
      description: "Covers Physics, Chemistry, Math lectures, mock test series & digital notes.",
      dueDayOfMonth: 10,
      active: true,
    },
    {
      id: "plan_neet",
      instituteId: INSTITUTE_ID,
      name: "NEET Achievers Quarterly Tuition",
      batchId: "bat_neet_a",
      amount: 24000,
      frequency: "quarterly" as const,
      description: "Includes NCERT masterclasses, lab modules & full-length OMR simulations.",
      dueDayOfMonth: 10,
      active: true,
    },
    {
      id: "plan_cbse",
      instituteId: INSTITUTE_ID,
      name: "CBSE XII Science Term Fee",
      batchId: "bat_cbse_12",
      amount: 16500,
      frequency: "quarterly" as const,
      description: "Board exam preparation with practical lab mentoring and sample papers.",
      dueDayOfMonth: 15,
      active: true,
    },
    {
      id: "plan_fnd",
      instituteId: INSTITUTE_ID,
      name: "Foundation X Scholars Fee",
      batchId: "bat_found_10",
      amount: 13500,
      frequency: "quarterly" as const,
      description: "Olympiad + board synergy program.",
      dueDayOfMonth: 12,
      active: true,
    },
    {
      id: "plan_cs",
      instituteId: INSTITUTE_ID,
      name: "Applied CS & AI Cohort Fee",
      batchId: "bat_cs_boot",
      amount: 18000,
      frequency: "one_time" as const,
      description: "Weekend intensive cohort including capstone evaluation.",
      dueDayOfMonth: 5,
      active: true,
    },
  ];

  const batchPlanMap = new Map(feePlans.map((p) => [p.batchId, p]));
  const feeInvoices: FeeInvoice[] = [];
  const payments: PaymentRecord[] = [];
  let paySeq = 1;

  students.forEach((stu, idx) => {
    const plan = batchPlanMap.get(stu.batchId) ?? feePlans[0];
    const discount = idx % 4 === 0 ? Math.round(plan.amount * 0.1) : 0;
    const net = plan.amount - discount;

    // Historical settled invoice (last quarter)
    const histId = `inv_h_${idx + 1}`;
    feeInvoices.push({
      id: histId,
      instituteId: INSTITUTE_ID,
      invoiceNumber: `INV-26-Q3-${String(101 + idx)}`,
      studentId: stu.id,
      batchId: stu.batchId,
      feePlanId: plan.id,
      title: `${plan.name} (Term 1)`,
      amount: plan.amount,
      discount,
      paidAmount: net,
      dueDate: dateDaysOffset(-75),
      status: "paid",
      createdAt: isoDaysAgo(92),
    });
    payments.push({
      id: `pay_${paySeq}`,
      instituteId: INSTITUTE_ID,
      receiptNumber: `RCP-2026-${String(400 + paySeq)}`,
      invoiceId: histId,
      studentId: stu.id,
      amount: net,
      method: idx % 3 === 0 ? "upi" : idx % 3 === 1 ? "bank_transfer" : "cash",
      reference: idx % 3 === 0 ? `UPI${88400 + paySeq}` : `TXN${77100 + paySeq}`,
      type: "payment",
      notes: "Term 1 tuition settled",
      collectedBy: "Priya Deshpande",
      paidAt: isoDaysAgo(80 - (idx % 12)),
    });
    paySeq++;

    // Current quarter invoice with varied realistic statuses
    const curId = `inv_c_${idx + 1}`;
    let paidAmount = net;
    let status: FeeInvoice["status"] = "paid";
    let dueOffset = 12;
    if (idx % 5 === 1) {
      paidAmount = Math.round(net * 0.5);
      status = "partial";
      dueOffset = 8;
    } else if (idx % 5 === 2) {
      paidAmount = 0;
      status = "pending";
      dueOffset = 10;
    } else if (idx % 5 === 3) {
      paidAmount = 0;
      status = "overdue";
      dueOffset = -9;
    }
    feeInvoices.push({
      id: curId,
      instituteId: INSTITUTE_ID,
      invoiceNumber: `INV-26-Q4-${String(201 + idx)}`,
      studentId: stu.id,
      batchId: stu.batchId,
      feePlanId: plan.id,
      title: `${plan.name} (Term 2)`,
      amount: plan.amount,
      discount,
      paidAmount,
      dueDate: dateDaysOffset(dueOffset),
      status,
      createdAt: isoDaysAgo(24),
    });

    if (paidAmount > 0) {
      payments.push({
        id: `pay_${paySeq}`,
        instituteId: INSTITUTE_ID,
        receiptNumber: `RCP-2026-${String(400 + paySeq)}`,
        invoiceId: curId,
        studentId: stu.id,
        amount: paidAmount,
        method: idx % 4 === 0 ? "upi" : idx % 4 === 1 ? "bank_transfer" : "cash",
        reference: `REF${99200 + paySeq}`,
        type: "payment",
        notes: status === "partial" ? "First installment received" : "Term 2 full payment",
        collectedBy: "Priya Deshpande",
        paidAt: isoDaysAgo(idx % 14, 14, 20),
      });
      paySeq++;
    }
  });

  // Add one illustrative refund record
  payments.push({
    id: `pay_${paySeq}`,
    instituteId: INSTITUTE_ID,
    receiptNumber: `REF-2026-019`,
    invoiceId: "inv_h_17",
    studentId: "stu_17",
    amount: 2000,
    method: "bank_transfer",
    reference: "NEFT-RF-9182",
    type: "refund",
    notes: "Lab deposit partial refund on batch transfer",
    collectedBy: "Priya Deshpande",
    paidAt: isoDaysAgo(11, 16, 0),
  });

  const exams = [
    {
      id: "exm_jee_mid",
      instituteId: INSTITUTE_ID,
      name: "JEE Pinnacle Mid-Term Test",
      code: "JEE-MT02",
      batchId: "bat_jee_a",
      examDate: dateDaysOffset(-12),
      startTime: "09:00",
      durationMinutes: 180,
      subjects: [
        { name: "Physics", maxMarks: 100, passMarks: 35 },
        { name: "Mathematics", maxMarks: 100, passMarks: 35 },
        { name: "Chemistry", maxMarks: 100, passMarks: 35 },
      ],
      status: "published" as const,
      instructions: "Scientific calculators prohibited. Complete OMR sheet neatly.",
      createdAt: isoDaysAgo(28),
    },
    {
      id: "exm_neet_unit",
      instituteId: INSTITUTE_ID,
      name: "NEET Full Syllabus Unit Assessment",
      code: "NEET-UA04",
      batchId: "bat_neet_a",
      examDate: dateDaysOffset(-8),
      startTime: "11:00",
      durationMinutes: 180,
      subjects: [
        { name: "Biology", maxMarks: 100, passMarks: 40 },
        { name: "Physics", maxMarks: 100, passMarks: 35 },
        { name: "Chemistry", maxMarks: 100, passMarks: 35 },
      ],
      status: "published" as const,
      instructions: "Bring blue/black ballpoint pen and student ID card.",
      createdAt: isoDaysAgo(20),
    },
    {
      id: "exm_jee_mock",
      instituteId: INSTITUTE_ID,
      name: "JEE Grand Mock Series #5",
      code: "JEE-GM05",
      batchId: "bat_jee_a",
      examDate: dateDaysOffset(6),
      startTime: "09:00",
      durationMinutes: 180,
      subjects: [
        { name: "Physics", maxMarks: 100, passMarks: 35 },
        { name: "Mathematics", maxMarks: 100, passMarks: 35 },
        { name: "Chemistry", maxMarks: 100, passMarks: 35 },
      ],
      status: "upcoming" as const,
      instructions: "Report 20 minutes prior to commencement.",
      createdAt: isoDaysAgo(5),
    },
    {
      id: "exm_cbse_pre",
      instituteId: INSTITUTE_ID,
      name: "CBSE XII Pre-Board Evaluation",
      code: "CBSE-PB01",
      batchId: "bat_cbse_12",
      examDate: dateDaysOffset(11),
      startTime: "10:00",
      durationMinutes: 180,
      subjects: [
        { name: "Mathematics", maxMarks: 100, passMarks: 33 },
        { name: "Physics", maxMarks: 100, passMarks: 33 },
        { name: "Computer Science", maxMarks: 100, passMarks: 33 },
      ],
      status: "upcoming" as const,
      instructions: "Standard CBSE marking scheme applies.",
      createdAt: isoDaysAgo(3),
    },
  ];

  const examMarks: ExamMark[] = [
    { id: "mk_1", instituteId: INSTITUTE_ID, examId: "exm_jee_mid", studentId: "stu_01", scores: { Physics: 92, Mathematics: 88, Chemistry: 90 }, remarks: "Consistent analytical rigor.", updatedAt: isoDaysAgo(6) },
    { id: "mk_2", instituteId: INSTITUTE_ID, examId: "exm_jee_mid", studentId: "stu_02", scores: { Physics: 95, Mathematics: 94, Chemistry: 91 }, remarks: "Top scorer in Electrostatics.", updatedAt: isoDaysAgo(6) },
    { id: "mk_3", instituteId: INSTITUTE_ID, examId: "exm_jee_mid", studentId: "stu_03", scores: { Physics: 74, Mathematics: 79, Chemistry: 72 }, remarks: "Revise Rotational Motion numericals.", updatedAt: isoDaysAgo(6) },
    { id: "mk_4", instituteId: INSTITUTE_ID, examId: "exm_jee_mid", studentId: "stu_04", scores: { Physics: 84, Mathematics: 82, Chemistry: 89 }, remarks: "Strong command in Organic Chemistry.", updatedAt: isoDaysAgo(6) },
    { id: "mk_5", instituteId: INSTITUTE_ID, examId: "exm_jee_mid", studentId: "stu_05", scores: { Physics: 65, Mathematics: 68, Chemistry: 61 }, remarks: "Focus on speed and accuracy.", updatedAt: isoDaysAgo(6) },
    { id: "mk_6", instituteId: INSTITUTE_ID, examId: "exm_jee_mid", studentId: "stu_06", scores: { Physics: 88, Mathematics: 85, Chemistry: 84 }, remarks: "Excellent steady upward trend.", updatedAt: isoDaysAgo(6) },
    { id: "mk_7", instituteId: INSTITUTE_ID, examId: "exm_neet_unit", studentId: "stu_07", scores: { Biology: 94, Physics: 78, Chemistry: 86 }, remarks: "Strong Human Physiology section.", updatedAt: isoDaysAgo(4) },
    { id: "mk_8", instituteId: INSTITUTE_ID, examId: "exm_neet_unit", studentId: "stu_08", scores: { Biology: 96, Physics: 84, Chemistry: 90 }, remarks: "Batch rank 1 performance.", updatedAt: isoDaysAgo(4) },
    { id: "mk_9", instituteId: INSTITUTE_ID, examId: "exm_neet_unit", studentId: "stu_09", scores: { Biology: 82, Physics: 69, Chemistry: 76 }, remarks: "Practice Optics worksheets.", updatedAt: isoDaysAgo(4) },
    { id: "mk_10", instituteId: INSTITUTE_ID, examId: "exm_neet_unit", studentId: "stu_10", scores: { Biology: 88, Physics: 75, Chemistry: 80 }, remarks: "Good improvement since last quiz.", updatedAt: isoDaysAgo(4) },
    { id: "mk_11", instituteId: INSTITUTE_ID, examId: "exm_neet_unit", studentId: "stu_11", scores: { Biology: 91, Physics: 82, Chemistry: 85 }, remarks: "Keep practicing assertion-reason sets.", updatedAt: isoDaysAgo(4) },
    { id: "mk_12", instituteId: INSTITUTE_ID, examId: "exm_neet_unit", studentId: "stu_12", scores: { Biology: 73, Physics: 58, Chemistry: 66 }, remarks: "Schedule doubt-clearing session.", updatedAt: isoDaysAgo(4) },
  ];

  return {
    version: 1,
    institute: {
      id: INSTITUTE_ID,
      name: "Apex Scholars Academy",
      tagline: "Smarter Institute Management. Better Learning Outcomes.",
      email: "admin@apexscholars.demo",
      phone: "+91 20 6640 8820",
      address: "42 Knowledge Park, Baner Road",
      city: "Pune",
      state: "Maharashtra",
      pincode: "411045",
      academicYear: "2026-27",
      currency: "INR",
      gstNumber: "27AABCA1234D1Z5",
      website: "https://apexscholars.demo",
      logoText: "AS",
      subscriptionPlan: "Professional",
      subscriptionStatus: "active",
      renewalDate: dateDaysOffset(42),
      notificationPrefs: {
        emailEnabled: true,
        smsEnabled: false,
        whatsappEnabled: false,
        feeReminders: true,
        attendanceAlerts: true,
        examPublishedAlerts: true,
      },
      defaultLanguage: "English (India)",
    },
    users: [
      {
        id: "usr_owner",
        instituteId: INSTITUTE_ID,
        name: "Dr. Siddharth Rao",
        email: "owner@vidyahq.demo",
        phone: "+91 98200 11001",
        passwordHash: demoPasswordHash,
        role: "owner",
        avatarColor: "#635BFF",
        status: "active",
        emailVerified: true,
        createdAt: isoDaysAgo(320),
        lastLoginAt: isoDaysAgo(0, 8, 30),
      },
      {
        id: "usr_manager",
        instituteId: INSTITUTE_ID,
        name: "Priya Deshpande",
        email: "manager@vidyahq.demo",
        phone: "+91 98200 11002",
        passwordHash: demoPasswordHash,
        role: "manager",
        avatarColor: "#8B5CF6",
        status: "active",
        emailVerified: true,
        createdAt: isoDaysAgo(260),
        lastLoginAt: isoDaysAgo(0, 9, 10),
      },
      {
        id: "usr_teacher",
        instituteId: INSTITUTE_ID,
        name: "Dr. Arvind Kulkarni",
        email: "teacher@vidyahq.demo",
        phone: "+91 98201 44120",
        passwordHash: demoPasswordHash,
        role: "teacher",
        avatarColor: "#22C7A9",
        status: "active",
        emailVerified: true,
        teacherId: "tch_01",
        createdAt: isoDaysAgo(240),
        lastLoginAt: isoDaysAgo(0, 7, 50),
      },
      {
        id: "usr_student",
        instituteId: INSTITUTE_ID,
        name: "Aarav Sharma",
        email: "student@vidyahq.demo",
        phone: "+91 98765 41000",
        passwordHash: demoPasswordHash,
        role: "student",
        avatarColor: "#3B82F6",
        status: "active",
        emailVerified: true,
        studentId: "stu_01",
        createdAt: isoDaysAgo(180),
        lastLoginAt: isoDaysAgo(1, 19, 15),
      },
    ],
    batches,
    teachers,
    students,
    attendance,
    feePlans,
    feeInvoices,
    payments,
    exams,
    examMarks,
    materials: [
      {
        id: "mat_01",
        instituteId: INSTITUTE_ID,
        title: "Rotational Mechanics Problem Workbook",
        description: "45 graded JEE Advanced problems with step-by-step free-body diagrams.",
        subject: "Physics",
        batchId: "bat_jee_a",
        type: "pdf",
        fileUrl: "https://example.org/demo-materials/rotational-mechanics.pdf",
        fileSize: "4.2 MB",
        uploadedBy: "Dr. Arvind Kulkarni",
        createdAt: isoDaysAgo(4),
      },
      {
        id: "mat_02",
        instituteId: INSTITUTE_ID,
        title: "Integral Calculus Visual Revision Deck",
        description: "Lecture slides covering definite integrals, properties, and area problems.",
        subject: "Mathematics",
        batchId: "bat_jee_a",
        type: "notes",
        fileUrl: "https://example.org/demo-materials/integral-calculus-notes.pdf",
        fileSize: "2.8 MB",
        uploadedBy: "Prof. Meera Nair",
        createdAt: isoDaysAgo(6),
      },
      {
        id: "mat_03",
        instituteId: INSTITUTE_ID,
        title: "Organic Reaction Mechanisms Walkthrough",
        description: "Recorded concept recap covering SN1, SN2, E1, and E2 pathways.",
        subject: "Chemistry",
        batchId: "bat_neet_a",
        type: "video",
        fileUrl: "https://example.org/demo-materials/organic-mechanisms-lecture",
        fileSize: "48 min",
        uploadedBy: "Dr. Kavita Deshmukh",
        createdAt: isoDaysAgo(9),
      },
      {
        id: "mat_04",
        instituteId: INSTITUTE_ID,
        title: "Human Physiology NCERT Summary Sheet",
        description: "High-yield annotated diagrams and clinical checkpoints.",
        subject: "Biology",
        batchId: "bat_neet_a",
        type: "pdf",
        fileUrl: "https://example.org/demo-materials/human-physiology.pdf",
        fileSize: "6.5 MB",
        uploadedBy: "Dr. Rohan Chatterjee",
        createdAt: isoDaysAgo(10),
      },
      {
        id: "mat_05",
        instituteId: INSTITUTE_ID,
        title: "Python Data Structures Lab Sheet #3",
        description: "Weekly assignment covering stacks, queues, and binary trees.",
        subject: "Computer Science",
        batchId: "bat_cbse_12",
        type: "assignment",
        fileUrl: "https://example.org/demo-materials/python-ds-lab3.pdf",
        fileSize: "1.4 MB",
        uploadedBy: "Vikramaditya Rao",
        createdAt: isoDaysAgo(3),
      },
      {
        id: "mat_06",
        instituteId: INSTITUTE_ID,
        title: "Academic Essay Structure Blueprint",
        description: "Rubric-aligned framework for CBSE board literature answers.",
        subject: "English",
        batchId: "all",
        type: "notes",
        fileUrl: "https://example.org/demo-materials/essay-blueprint.pdf",
        fileSize: "980 KB",
        uploadedBy: "Sneha Verma",
        createdAt: isoDaysAgo(14),
      },
    ],
    timetable: [
      { id: "tt_1", instituteId: INSTITUTE_ID, batchId: "bat_jee_a", teacherId: "tch_01", subject: "Physics", dayOfWeek: "Mon", startTime: "07:30", endTime: "09:00", room: "Room 301", color: "#635BFF" },
      { id: "tt_2", instituteId: INSTITUTE_ID, batchId: "bat_jee_a", teacherId: "tch_02", subject: "Mathematics", dayOfWeek: "Mon", startTime: "09:15", endTime: "10:30", room: "Room 301", color: "#8B5CF6" },
      { id: "tt_3", instituteId: INSTITUTE_ID, batchId: "bat_neet_a", teacherId: "tch_04", subject: "Biology", dayOfWeek: "Mon", startTime: "11:00", endTime: "12:30", room: "Room 204", color: "#22C7A9" },
      { id: "tt_4", instituteId: INSTITUTE_ID, batchId: "bat_neet_a", teacherId: "tch_03", subject: "Chemistry", dayOfWeek: "Mon", startTime: "12:45", endTime: "14:00", room: "Room 204", color: "#10B981" },
      { id: "tt_5", instituteId: INSTITUTE_ID, batchId: "bat_cbse_12", teacherId: "tch_02", subject: "Mathematics", dayOfWeek: "Mon", startTime: "16:00", endTime: "17:15", room: "Lab 102", color: "#8B5CF6" },
      { id: "tt_6", instituteId: INSTITUTE_ID, batchId: "bat_jee_a", teacherId: "tch_03", subject: "Chemistry", dayOfWeek: "Tue", startTime: "07:30", endTime: "09:00", room: "Room 301", color: "#10B981" },
      { id: "tt_7", instituteId: INSTITUTE_ID, batchId: "bat_jee_a", teacherId: "tch_01", subject: "Physics", dayOfWeek: "Tue", startTime: "09:15", endTime: "10:30", room: "Room 301", color: "#635BFF" },
      { id: "tt_8", instituteId: INSTITUTE_ID, batchId: "bat_found_10", teacherId: "tch_05", subject: "English", dayOfWeek: "Tue", startTime: "16:30", endTime: "18:00", room: "Room 105", color: "#EC4899" },
      { id: "tt_9", instituteId: INSTITUTE_ID, batchId: "bat_jee_a", teacherId: "tch_02", subject: "Mathematics", dayOfWeek: "Wed", startTime: "07:30", endTime: "09:00", room: "Room 301", color: "#8B5CF6" },
      { id: "tt_10", instituteId: INSTITUTE_ID, batchId: "bat_neet_a", teacherId: "tch_01", subject: "Physics", dayOfWeek: "Wed", startTime: "11:00", endTime: "12:30", room: "Room 204", color: "#635BFF" },
      { id: "tt_11", instituteId: INSTITUTE_ID, batchId: "bat_cbse_12", teacherId: "tch_06", subject: "Computer Science", dayOfWeek: "Wed", startTime: "16:00", endTime: "17:30", room: "Lab 102", color: "#F59E0B" },
      { id: "tt_12", instituteId: INSTITUTE_ID, batchId: "bat_jee_a", teacherId: "tch_01", subject: "Physics", dayOfWeek: "Thu", startTime: "07:30", endTime: "09:00", room: "Room 301", color: "#635BFF" },
      { id: "tt_13", instituteId: INSTITUTE_ID, batchId: "bat_neet_a", teacherId: "tch_04", subject: "Biology", dayOfWeek: "Thu", startTime: "11:00", endTime: "12:30", room: "Room 204", color: "#22C7A9" },
      { id: "tt_14", instituteId: INSTITUTE_ID, batchId: "bat_found_10", teacherId: "tch_03", subject: "Chemistry", dayOfWeek: "Thu", startTime: "16:30", endTime: "18:00", room: "Room 105", color: "#10B981" },
      { id: "tt_15", instituteId: INSTITUTE_ID, batchId: "bat_jee_a", teacherId: "tch_03", subject: "Chemistry", dayOfWeek: "Fri", startTime: "07:30", endTime: "09:00", room: "Room 301", color: "#10B981" },
      { id: "tt_16", instituteId: INSTITUTE_ID, batchId: "bat_cbse_12", teacherId: "tch_05", subject: "English", dayOfWeek: "Fri", startTime: "16:00", endTime: "17:15", room: "Lab 102", color: "#EC4899" },
      { id: "tt_17", instituteId: INSTITUTE_ID, batchId: "bat_cs_boot", teacherId: "tch_06", subject: "Computer Science", dayOfWeek: "Sat", startTime: "10:00", endTime: "12:30", room: "Innovation Studio", color: "#F59E0B" },
      { id: "tt_18", instituteId: INSTITUTE_ID, batchId: "bat_found_10", teacherId: "tch_02", subject: "Mathematics", dayOfWeek: "Sat", startTime: "16:30", endTime: "18:00", room: "Room 105", color: "#8B5CF6" },
    ],
    notices: [
      {
        id: "not_01",
        instituteId: INSTITUTE_ID,
        title: "JEE Grand Mock Series #5 Schedule & Instructions",
        content: "All JEE Pinnacle 2027 students must report to Room 301 by 08:40 AM with their ID card and black ballpoint pen. Analysis session follows at 02:00 PM.",
        audience: "students",
        priority: "urgent",
        pinned: true,
        authorName: "Dr. Siddharth Rao",
        readBy: ["usr_owner", "usr_manager"],
        createdAt: isoDaysAgo(1, 10, 15),
      },
      {
        id: "not_02",
        instituteId: INSTITUTE_ID,
        title: "Term 2 Fee Payment Reminder",
        content: "Kindly ensure Term 2 installments are cleared before the due date to avoid late fee reminders. Receipts are generated automatically upon confirmation.",
        audience: "parents",
        priority: "important",
        pinned: true,
        authorName: "Priya Deshpande",
        readBy: ["usr_owner"],
        createdAt: isoDaysAgo(2, 14, 0),
      },
      {
        id: "not_03",
        instituteId: INSTITUTE_ID,
        title: "Faculty Curriculum Review Meeting",
        content: "All senior faculty members are requested to attend the Q4 syllabus pacing review on Friday at 02:30 PM in the Seminar Hall.",
        audience: "teachers",
        priority: "important",
        pinned: false,
        authorName: "Dr. Siddharth Rao",
        readBy: ["usr_owner", "usr_teacher"],
        createdAt: isoDaysAgo(3, 11, 30),
      },
      {
        id: "not_04",
        instituteId: INSTITUTE_ID,
        title: "Winter Doubt-Clearing Clinics Extended",
        content: "Extra 1:1 doubt clinics for Physics and Biology are open every Tuesday and Thursday from 03:00 PM to 04:30 PM.",
        audience: "all",
        priority: "normal",
        pinned: false,
        authorName: "Dr. Arvind Kulkarni",
        readBy: [],
        createdAt: isoDaysAgo(5, 16, 45),
      },
    ],
    messages: [
      {
        id: "msg_01",
        instituteId: INSTITUTE_ID,
        subject: "Mid-Term Results Published — Parent Portal Ready",
        body: "JEE Pinnacle Mid-Term Test report cards are now live. Review subject breakdowns and faculty remarks in the student portal.",
        audience: "parents",
        recipientLabel: "JEE Pinnacle 2027 Parents (6)",
        channels: ["in_app", "email"],
        deliveryStatus: "preview_only",
        read: true,
        sentBy: "Priya Deshpande",
        sentAt: isoDaysAgo(5, 15, 20),
      },
      {
        id: "msg_02",
        instituteId: INSTITUTE_ID,
        subject: "Pending Attendance Alert — Lab Session",
        body: "Friendly reminder to finalize today's attendance sheet for NEET Achievers A before 05:00 PM.",
        audience: "teachers",
        recipientLabel: "Dr. Rohan Chatterjee",
        channels: ["in_app"],
        deliveryStatus: "delivered",
        read: false,
        sentBy: "Priya Deshpande",
        sentAt: isoDaysAgo(1, 13, 10),
      },
      {
        id: "msg_03",
        instituteId: INSTITUTE_ID,
        subject: "Saturday Applied CS Workshop Confirmation",
        body: "Please bring your laptop with Python 3.12 installed for this weekend's data structures lab.",
        audience: "students",
        recipientLabel: "Applied CS & AI Cohort (3)",
        channels: ["in_app", "whatsapp"],
        deliveryStatus: "preview_only",
        read: false,
        sentBy: "Vikramaditya Rao",
        sentAt: isoDaysAgo(2, 18, 0),
      },
    ],
    staff: [
      { id: "stf_01", instituteId: INSTITUTE_ID, employeeCode: "STF-001", name: "Priya Deshpande", email: "manager@vidyahq.demo", phone: "+91 98200 11002", roleTitle: "Operations Manager", department: "Administration", monthlySalary: 72000, joiningDate: "2021-03-01", status: "active", lastPaidMonth: "November 2026", lastPaidStatus: "paid", lastPaidAt: isoDaysAgo(18), avatarColor: "#8B5CF6" },
      { id: "stf_02", instituteId: INSTITUTE_ID, employeeCode: "STF-002", name: "Nikhil Kulkarni", email: "nikhil.k@apexscholars.demo", phone: "+91 98200 22014", roleTitle: "Senior Accountant", department: "Accounts", monthlySalary: 54000, joiningDate: "2022-02-10", status: "active", lastPaidMonth: "December 2026", lastPaidStatus: "pending", avatarColor: "#22C7A9" },
      { id: "stf_03", instituteId: INSTITUTE_ID, employeeCode: "STF-003", name: "Roshni Naik", email: "roshni.n@apexscholars.demo", phone: "+91 98200 22015", roleTitle: "Admissions Counselor", department: "Admissions", monthlySalary: 42000, joiningDate: "2023-05-01", status: "active", lastPaidMonth: "December 2026", lastPaidStatus: "pending", avatarColor: "#EC4899" },
      { id: "stf_04", instituteId: INSTITUTE_ID, employeeCode: "STF-004", name: "Harish More", email: "harish.m@apexscholars.demo", phone: "+91 98200 22016", roleTitle: "Exam Controller", department: "Academics", monthlySalary: 58000, joiningDate: "2022-07-15", status: "active", lastPaidMonth: "November 2026", lastPaidStatus: "paid", lastPaidAt: isoDaysAgo(17), avatarColor: "#3B82F6" },
      { id: "stf_05", instituteId: INSTITUTE_ID, employeeCode: "STF-005", name: "Sunil Pawar", email: "sunil.p@apexscholars.demo", phone: "+91 98200 22017", roleTitle: "Campus Coordinator", department: "Operations", monthlySalary: 32000, joiningDate: "2023-09-01", status: "on_leave", lastPaidMonth: "December 2026", lastPaidStatus: "pending", avatarColor: "#F59E0B" },
    ],
    activities: [
      { id: "act_1", instituteId: INSTITUTE_ID, actorName: "Priya Deshpande", actorRole: "manager", category: "fee", title: "Fee payment received", description: "Collected ₹22,950 via UPI from Aarav Sharma (Term 2).", createdAt: isoDaysAgo(0, 9, 45) },
      { id: "act_2", instituteId: INSTITUTE_ID, actorName: "Dr. Arvind Kulkarni", actorRole: "teacher", category: "attendance", title: "Attendance saved", description: "JEE Pinnacle 2027 attendance submitted for today.", createdAt: isoDaysAgo(0, 8, 20) },
      { id: "act_3", instituteId: INSTITUTE_ID, actorName: "Dr. Siddharth Rao", actorRole: "owner", category: "notice", title: "Urgent notice pinned", description: "Published JEE Grand Mock Series #5 instructions.", createdAt: isoDaysAgo(1, 10, 15) },
      { id: "act_4", instituteId: INSTITUTE_ID, actorName: "Dr. Rohan Chatterjee", actorRole: "teacher", category: "exam", title: "Results published", description: "NEET Full Syllabus Unit Assessment marks finalized.", createdAt: isoDaysAgo(2, 16, 10) },
      { id: "act_5", instituteId: INSTITUTE_ID, actorName: "Priya Deshpande", actorRole: "manager", category: "student", title: "New student enrolled", description: "Rudra Mishra assigned to Applied CS & AI Cohort.", createdAt: isoDaysAgo(3, 12, 30) },
      { id: "act_6", instituteId: INSTITUTE_ID, actorName: "Dr. Arvind Kulkarni", actorRole: "teacher", category: "system", title: "Workbook uploaded", description: "Added Rotational Mechanics Problem Workbook (PDF).", createdAt: isoDaysAgo(4, 15, 0) },
    ],
    inquiries: [],
  };
}
