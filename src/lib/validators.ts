import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  remember: z.boolean().optional(),
});

export const registerSchema = z
  .object({
    instituteName: z.string().min(2, "Institute name is required").max(120),
    name: z.string().min(2, "Full name is required").max(100),
    email: z.string().email("Enter a valid email address"),
    phone: z.string().min(7, "Enter a valid phone number").max(20),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Include at least one uppercase letter")
      .regex(/[0-9]/, "Include at least one number"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const studentSchema = z.object({
  name: z.string().min(2, "Student name is required").max(100),
  email: z.string().email("Enter a valid email address"),
  phone: z.string().min(7, "Enter a valid phone number").max(20),
  dateOfBirth: z.string().min(4, "Date of birth is required"),
  gender: z.enum(["Male", "Female", "Other"]),
  address: z.string().max(300).optional().default(""),
  parentName: z.string().min(2, "Parent / guardian name is required").max(100),
  parentPhone: z.string().min(7, "Parent phone is required").max(20),
  parentEmail: z.string().email("Valid parent email").or(z.literal("")).optional().default(""),
  batchId: z.string().min(1, "Select a batch"),
  admissionDate: z.string().min(4, "Admission date is required"),
  status: z.enum(["active", "inactive", "graduated"]).default("active"),
  notes: z.string().max(500).optional().default(""),
});

export const teacherSchema = z.object({
  name: z.string().min(2, "Teacher name is required").max(100),
  email: z.string().email("Enter a valid email address"),
  phone: z.string().min(7, "Enter a valid phone number").max(20),
  subjects: z.array(z.string().min(1)).min(1, "Assign at least one subject"),
  qualification: z.string().min(2, "Qualification is required").max(120),
  experienceYears: z.coerce.number().min(0).max(60),
  joiningDate: z.string().min(4, "Joining date is required"),
  monthlySalary: z.coerce.number().min(0, "Salary cannot be negative"),
  status: z.enum(["active", "on_leave", "inactive"]).default("active"),
  bio: z.string().max(500).optional().default(""),
});

export const batchSchema = z.object({
  name: z.string().min(2, "Batch name is required").max(100),
  code: z.string().min(2, "Batch code is required").max(20),
  program: z.string().min(2, "Program is required").max(80),
  subjects: z.array(z.string().min(1)).min(1, "Add at least one subject"),
  teacherId: z.string().min(1, "Assign a lead teacher"),
  schedule: z.string().min(3, "Schedule is required").max(100),
  room: z.string().min(1, "Room is required").max(40),
  capacity: z.coerce.number().int().min(1).max(500),
  status: z.enum(["active", "archived"]).default("active"),
  startDate: z.string().min(4),
  monthlyFee: z.coerce.number().min(0),
  color: z.string().default("#635BFF"),
});

export const attendanceBatchSubmitSchema = z.object({
  batchId: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD"),
  overwrite: z.boolean().optional().default(false),
  entries: z
    .array(
      z.object({
        studentId: z.string().min(1),
        status: z.enum(["present", "absent", "late", "leave"]),
        remarks: z.string().max(200).optional().default(""),
      })
    )
    .min(1),
});

export const feePlanSchema = z.object({
  name: z.string().min(2, "Plan name is required").max(100),
  batchId: z.string().min(1),
  amount: z.coerce.number().positive("Amount must be greater than zero"),
  frequency: z.enum(["monthly", "quarterly", "annual", "one_time"]),
  description: z.string().max(300).optional().default(""),
  dueDayOfMonth: z.coerce.number().int().min(1).max(28),
  active: z.boolean().default(true),
});

export const feeInvoiceSchema = z.object({
  studentId: z.string().min(1, "Select a student"),
  title: z.string().min(2, "Invoice title is required").max(120),
  amount: z.coerce.number().positive("Amount must be greater than zero"),
  discount: z.coerce.number().min(0).default(0),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD date"),
  feePlanId: z.string().optional().default("manual"),
});

export const paymentSchema = z.object({
  invoiceId: z.string().min(1),
  amount: z.coerce.number().positive("Payment amount must be positive"),
  method: z.enum(["cash", "upi", "bank_transfer", "online"]),
  reference: z.string().max(80).optional().default(""),
  type: z.enum(["payment", "refund"]).default("payment"),
  notes: z.string().max(250).optional().default(""),
});

export const examSchema = z.object({
  name: z.string().min(2, "Exam name is required").max(120),
  code: z.string().min(2, "Exam code is required").max(20),
  batchId: z.string().min(1, "Select a batch"),
  examDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD date"),
  startTime: z.string().min(4),
  durationMinutes: z.coerce.number().int().min(15).max(360),
  subjects: z
    .array(
      z.object({
        name: z.string().min(1),
        maxMarks: z.coerce.number().positive(),
        passMarks: z.coerce.number().min(0),
      })
    )
    .min(1, "Add at least one subject"),
  status: z.enum(["upcoming", "ongoing", "published"]).default("upcoming"),
  instructions: z.string().max(500).optional().default(""),
});

export const examMarksSubmitSchema = z.object({
  examId: z.string().min(1),
  entries: z.array(
    z.object({
      studentId: z.string().min(1),
      scores: z.record(z.string(), z.coerce.number().min(0)),
      remarks: z.string().max(200).optional().default(""),
    })
  ),
});

export const noticeSchema = z.object({
  title: z.string().min(3, "Title is required").max(140),
  content: z.string().min(5, "Content is required").max(2000),
  audience: z.enum(["all", "students", "teachers", "parents"]),
  priority: z.enum(["normal", "important", "urgent"]).default("normal"),
  pinned: z.boolean().default(false),
});

export const materialSchema = z.object({
  title: z.string().min(2, "Title is required").max(140),
  description: z.string().max(400).optional().default(""),
  subject: z.string().min(1, "Subject is required").max(60),
  batchId: z.string().min(1),
  type: z.enum(["pdf", "video", "notes", "assignment"]),
  fileUrl: z.string().url("Provide a valid http(s) URL").or(z.string().startsWith("/")),
  fileSize: z.string().max(30).optional().default("1.2 MB"),
});

export const timetableSlotSchema = z.object({
  batchId: z.string().min(1),
  teacherId: z.string().min(1),
  subject: z.string().min(1).max(60),
  dayOfWeek: z.enum(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, "Use HH:MM"),
  endTime: z.string().regex(/^\d{2}:\d{2}$/, "Use HH:MM"),
  room: z.string().min(1).max(40),
  color: z.string().default("#635BFF"),
});

export const messageSchema = z.object({
  subject: z.string().min(2, "Subject is required").max(140),
  body: z.string().min(5, "Message body is required").max(2000),
  audience: z.enum(["all", "students", "teachers", "parents"]),
  recipientLabel: z.string().min(2).max(120),
  channels: z.array(z.enum(["in_app", "email", "sms", "whatsapp"])).min(1),
});

export const contactSchema = z.object({
  name: z.string().min(2, "Name is required").max(100),
  email: z.string().email("Enter a valid email"),
  instituteName: z.string().min(2, "Institute name is required").max(120),
  studentCount: z.string().min(1, "Select student range"),
  message: z.string().min(10, "Please share a few details (10+ characters)").max(1500),
});
