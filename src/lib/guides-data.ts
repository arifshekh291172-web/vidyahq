export interface StudyGuide {
  slug: string;
  title: string;
  description: string;
  category: string;
  readMinutes: number;
  publishedDate: string;
  keywords: string[];
  sections: Array<{
    heading: string;
    paragraphs: string[];
    bullets?: string[];
  }>;
}

export const STUDY_GUIDES: StudyGuide[] = [
  {
    slug: "maintain-75-percent-attendance-guide",
    title: "How to Maintain 75%+ Attendance Without Stress",
    description:
      "Practical tracking habits, buffer math, and recovery strategies so students never fall below mandatory 75% or 85% attendance thresholds.",
    category: "Attendance & Habits",
    readMinutes: 4,
    publishedDate: "2026-12-31",
    keywords: ["75 percent attendance calculator", "how to increase attendance", "college attendance tips"],
    sections: [
      {
        heading: "Why Building a Buffer Early Matters",
        paragraphs: [
          "Most boards, coaching programs, and universities enforce a minimum attendance threshold of 75% (and 85% for honors or merit scholarships). Missing even 5 classes in a 20-lecture month pushes you right to the edge.",
          "The simplest way to stay stress-free is aiming for 85–90% in the first half of the term. That buffer absorbs unexpected illness, family events, or travel without risking exam eligibility.",
        ],
      },
      {
        heading: "Simple Formula to Recover Low Attendance",
        paragraphs: [
          "Use our free Attendance Target Calculator on the Tools page to know the exact streak required. Conceptually, if you have attended A out of T classes and need percentage P:",
        ],
        bullets: [
          "Attending X consecutive classes raises your rate to (A + X) / (T + X).",
          "At 65% after 40 classes, reaching 75% takes 16 straight attended classes — not just 4.",
          "Track attendance weekly instead of waiting for the end-of-term notice.",
        ],
      },
      {
        heading: "Three Practical Habits That Work",
        paragraphs: [
          "Treat morning lectures like fixed appointments, keep a backup alarm 10 minutes earlier, and immediately notify faculty for approved medical or official leave so records stay accurate.",
        ],
      },
    ],
  },
  {
    slug: "smart-revision-schedule-jee-neet-boards",
    title: "Smart Revision Schedule for JEE, NEET & Board Exams",
    description:
      "A balanced spaced-repetition revision framework combining active recall, mock tests, and error logs for high-retention exam preparation.",
    category: "Exam Strategy",
    readMinutes: 5,
    publishedDate: "2026-12-31",
    keywords: ["JEE revision timetable", "NEET study schedule", "board exam preparation tips"],
    sections: [
      {
        heading: "Stop Re-Reading Notes Passively",
        paragraphs: [
          "Reading highlighted textbooks creates the illusion of mastery, while exam halls test retrieval under time pressure. Swap passive reading for active recall: close the book, write key formulas or definitions from memory, and check what you missed.",
        ],
      },
      {
        heading: "The 1–3–7–21 Spaced Repetition Cycle",
        paragraphs: [
          "Review every newly completed chapter on a predictable rhythm instead of cramming everything in the final week:",
        ],
        bullets: [
          "Day 1: Solve 10–15 mixed problems immediately after class.",
          "Day 3: Re-attempt only the questions you got wrong or skipped.",
          "Day 7: Complete a 30-minute timed mini-quiz.",
          "Day 21: Combine the chapter into a cumulative mock test.",
        ],
      },
      {
        heading: "Protect Sleep & Weekly Review Slots",
        paragraphs: [
          "Seven to eight hours of consistent sleep strengthens memory consolidation far more than late-night cramming. Reserve Sunday evenings for reviewing your mistake notebook and planning the next week's top three weak topics.",
        ],
      },
    ],
  },
  {
    slug: "cgpa-to-percentage-conversion-guide",
    title: "CGPA vs Percentage: Complete Conversion Guide for Students",
    description:
      "Understand how the 9.5x CBSE multiplier, 10-point university scales, and 4.0 GPA conversions work — with clear examples and accuracy tips.",
    category: "Grades & Academics",
    readMinutes: 4,
    publishedDate: "2026-12-31",
    keywords: ["CGPA to percentage formula", "CBSE 9.5 multiplier", "GPA conversion India"],
    sections: [
      {
        heading: "Standard CBSE 9.5 Multiplier",
        paragraphs: [
          "For CBSE 10-point grading systems that use the standard indicative formula, Percentage is estimated as CGPA × 9.5. For example, an 8.6 CGPA converts to approximately 81.7%.",
        ],
      },
      {
        heading: "Always Check Your Official Transcript Rules",
        paragraphs: [
          "Different universities and state boards publish their own official conversion formulas — some subtract 0.75 before multiplying by 10, while others multiply directly by 10.",
        ],
        bullets: [
          "Use CGPA × 9.5 for indicative CBSE estimates.",
          "Use CGPA × 10 only when explicitly mandated by your institution.",
          "Attach the official conversion certificate from your university for admissions or job applications.",
        ],
      },
    ],
  },
  {
    slug: "turn-mock-test-mistakes-into-higher-scores",
    title: "How to Turn Mock Test Mistakes into Higher Scores",
    description:
      "Why taking more mocks alone stops working — and how a 20-minute post-test error audit drives consistent jumps in rank and accuracy.",
    category: "Test Analysis",
    readMinutes: 4,
    publishedDate: "2026-12-31",
    keywords: ["mock test analysis method", "reduce negative marking", "exam accuracy tips"],
    sections: [
      {
        heading: "Categorize Every Lost Mark",
        paragraphs: [
          "After every test, classify every skipped or incorrect question into one of four buckets before moving on to the next syllabus topic:",
        ],
        bullets: [
          "Concept gap: You did not understand the underlying rule or derivation.",
          "Formula lapse: You knew the concept but forgot the formula under pressure.",
          "Reading / silly error: Sign slip, unit mismatch, or misread 'NOT / INCORRECT'.",
          "Time crunch: You knew how to solve it but ran out of minutes.",
        ],
      },
      {
        heading: "Re-Solve Mistakes Three Days Later",
        paragraphs: [
          "Reading a solution key feels easy, but re-solving the blank question 72 hours later proves whether the fix actually stuck. Students who maintain a lean Error Notebook routinely eliminate 40–60% of avoidable negative marks.",
        ],
      },
    ],
  },
];

export function getGuideBySlug(slug: string): StudyGuide | undefined {
  return STUDY_GUIDES.find((g) => g.slug === slug);
}

