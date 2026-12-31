export type UserRole = "owner" | "manager" | "teacher" | "student";

export type AttendanceStatus = "present" | "absent" | "late" | "leave";

export type FeeStatus = "paid" | "partial" | "pending" | "overdue" | "refunded";

export type PaymentMethod = "cash" | "upi" | "bank_transfer" | "online";

export type AudienceType = "all" | "students" | "teachers" | "parents";

export type MaterialType = "pdf" | "video" | "notes" | "assignment";

export interface SessionUser {
  id: string;
  instituteId: string;
  name: string;
  email: string;
  role: UserRole;
  avatarColor: string;
  studentId?: string;
  teacherId?: string;
  isDemo: boolean;
}

export interface InstituteSettings {
  id: string;
  name: string;
  tagline: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  academicYear: string;
  currency: string;
  gstNumber: string;
  website: string;
  logoText: string;
  subscriptionPlan: "Starter" | "Professional" | "Enterprise";
  subscriptionStatus: "active" | "trialing";
  renewalDate: string;
  notificationPrefs: {
    emailEnabled: boolean;
    smsEnabled: boolean;
    whatsappEnabled: boolean;
    feeReminders: boolean;
    attendanceAlerts: boolean;
    examPublishedAlerts: boolean;
  };
  defaultLanguage: string;
}

export interface UserAccount {
  id: string;
  instituteId: string;
  name: string;
  email: string;
  phone: string;
  passwordHash: string;
  role: UserRole;
  avatarColor: string;
  status: "active" | "invited" | "inactive";
  emailVerified: boolean;
  studentId?: string;
  teacherId?: string;
  createdAt: string;
  lastLoginAt: string;
}

export interface Batch {
  id: string;
  instituteId: string;
  name: string;
  code: string;
  program: string;
  subjects: string[];
  teacherId: string;
  schedule: string;
  room: string;
  capacity: number;
  status: "active" | "archived";
  startDate: string;
  color: string;
  monthlyFee: number;
}

export interface Teacher {
  id: string;
  instituteId: string;
  employeeCode: string;
  name: string;
  email: string;
  phone: string;
  subjects: string[];
  qualification: string;
  experienceYears: number;
  joiningDate: string;
  monthlySalary: number;
  status: "active" | "on_leave" | "inactive";
  attendanceRate: number;
  performanceScore: number;
  avatarColor: string;
  bio: string;
}

export interface StudentDocument {
  id: string;
  name: string;
  category: "id_proof" | "marksheet" | "admission" | "certificate" | "other";
  sizeLabel: string;
  uploadedAt: string;
  url: string;
}

export interface Student {
  id: string;
  instituteId: string;
  studentCode: string;
  name: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender: "Male" | "Female" | "Other";
  address: string;
  parentName: string;
  parentPhone: string;
  parentEmail: string;
  batchId: string;
  admissionDate: string;
  status: "active" | "inactive" | "graduated";
  avatarColor: string;
  notes: string;
  documents: StudentDocument[];
}

export interface AttendanceRecord {
  id: string;
  instituteId: string;
  studentId: string;
  batchId: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  remarks: string;
  markedBy: string;
  updatedAt: string;
}

export interface FeePlan {
  id: string;
  instituteId: string;
  name: string;
  batchId: string | "all";
  amount: number;
  frequency: "monthly" | "quarterly" | "annual" | "one_time";
  description: string;
  dueDayOfMonth: number;
  active: boolean;
}

export interface FeeInvoice {
  id: string;
  instituteId: string;
  invoiceNumber: string;
  studentId: string;
  batchId: string;
  feePlanId: string;
  title: string;
  amount: number;
  discount: number;
  paidAmount: number;
  dueDate: string; // YYYY-MM-DD
  status: FeeStatus;
  createdAt: string;
}

export interface PaymentRecord {
  id: string;
  instituteId: string;
  receiptNumber: string;
  invoiceId: string;
  studentId: string;
  amount: number;
  method: PaymentMethod;
  reference: string;
  type: "payment" | "refund";
  notes: string;
  collectedBy: string;
  paidAt: string;
}

export interface ExamSubject {
  name: string;
  maxMarks: number;
  passMarks: number;
}

export interface Exam {
  id: string;
  instituteId: string;
  name: string;
  code: string;
  batchId: string;
  examDate: string;
  startTime: string;
  durationMinutes: number;
  subjects: ExamSubject[];
  status: "upcoming" | "ongoing" | "published";
  instructions: string;
  createdAt: string;
}

export interface ExamMark {
  id: string;
  instituteId: string;
  examId: string;
  studentId: string;
  scores: Record<string, number>; // subjectName -> marks obtained
  remarks: string;
  updatedAt: string;
}

export interface StudyMaterial {
  id: string;
  instituteId: string;
  title: string;
  description: string;
  subject: string;
  batchId: string | "all";
  type: MaterialType;
  fileUrl: string;
  fileSize: string;
  uploadedBy: string;
  createdAt: string;
}

export interface TimetableSlot {
  id: string;
  instituteId: string;
  batchId: string;
  teacherId: string;
  subject: string;
  dayOfWeek: "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat";
  startTime: string; // HH:mm
  endTime: string;   // HH:mm
  room: string;
  color: string;
}

export interface Notice {
  id: string;
  instituteId: string;
  title: string;
  content: string;
  audience: AudienceType;
  priority: "normal" | "important" | "urgent";
  pinned: boolean;
  authorName: string;
  readBy: string[];
  createdAt: string;
}

export interface CommunicationMessage {
  id: string;
  instituteId: string;
  subject: string;
  body: string;
  audience: AudienceType;
  recipientLabel: string;
  channels: Array<"in_app" | "email" | "sms" | "whatsapp">;
  deliveryStatus: "delivered" | "queued" | "failed" | "partial";
  deliveryError?: string;
  sentCount?: number;
  messageId?: string;
  read: boolean;
  sentBy: string;
  sentAt: string;
}

export interface AuthTokenRecord {
  id: string;
  email: string;
  userId: string;
  kind: "password_reset" | "email_verify" | "otp";
  tokenHash: string;
  attempts: number;
  expiresAt: string;
  usedAt?: string;
  createdAt: string;
}

export interface StaffMember {
  id: string;
  instituteId: string;
  employeeCode: string;
  name: string;
  email: string;
  phone: string;
  roleTitle: string;
  department: "Academics" | "Administration" | "Accounts" | "Admissions" | "Operations";
  monthlySalary: number;
  joiningDate: string;
  status: "active" | "on_leave";
  lastPaidMonth: string;
  lastPaidStatus: "paid" | "pending";
  lastPaidAt?: string;
  avatarColor: string;
}

export interface ActivityLog {
  id: string;
  instituteId: string;
  actorName: string;
  actorRole: UserRole;
  category: "student" | "teacher" | "attendance" | "fee" | "exam" | "notice" | "system" | "staff";
  title: string;
  description: string;
  createdAt: string;
}

export interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  instituteName: string;
  studentCount: string;
  message: string;
  createdAt: string;
}

export interface DatabaseState {
  version: number;
  institute: InstituteSettings;
  users: UserAccount[];
  batches: Batch[];
  teachers: Teacher[];
  students: Student[];
  attendance: AttendanceRecord[];
  feePlans: FeePlan[];
  feeInvoices: FeeInvoice[];
  payments: PaymentRecord[];
  exams: Exam[];
  examMarks: ExamMark[];
  materials: StudyMaterial[];
  timetable: TimetableSlot[];
  notices: Notice[];
  messages: CommunicationMessage[];
  staff: StaffMember[];
  activities: ActivityLog[];
  inquiries: ContactInquiry[];
  authTokens?: AuthTokenRecord[];
}
