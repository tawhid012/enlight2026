import fs from "node:fs";
import path from "node:path";
import type {
  AcademicProgramme,
  AcademicStream,
  AdmissionApplication,
  Announcement,
  AuditLog,
  Batch,
  CommunicationLog,
  InstitutionSettings,
  MonthlyFee,
  Payment,
  ReminderSettings,
  ScholarshipApplication,
  ScholarshipExam,
  ScholarshipPopupSettings,
  StreamSubjectMapping,
  Student,
  Subject,
  WebsiteContentBundle,
} from "./types";

export interface LocalDatabase {
  institution_settings: InstitutionSettings;
  academic_programmes: AcademicProgramme[];
  academic_streams: AcademicStream[];
  stream_subjects: StreamSubjectMapping[];
  subjects: Subject[];
  batches: Batch[];
  students: Student[];
  admission_applications: AdmissionApplication[];
  monthly_fees: MonthlyFee[];
  payments: Payment[];
  scholarship_exams: ScholarshipExam[];
  scholarship_applications: ScholarshipApplication[];
  scholarship_popup_settings: ScholarshipPopupSettings;
  announcements: Announcement[];
  website_content: WebsiteContentBundle;
  reminder_settings: ReminderSettings;
  communication_logs: CommunicationLog[];
  audit_logs: AuditLog[];
}

const DB_PATH = path.join(process.cwd(), ".next", "enlight-local-db.json");

export function getInitialVerifiedDatabase(): LocalDatabase {
  const now = new Date().toISOString();
  const progVI = "11111111-1111-4111-8111-111111111106";
  const progVII = "11111111-1111-4111-8111-111111111107";
  const progVIII = "11111111-1111-4111-8111-111111111108";
  const progIX = "11111111-1111-4111-8111-111111111109";
  const progX = "11111111-1111-4111-8111-111111111110";
  const progXI = "11111111-1111-4111-8111-111111111111";
  const progXII = "11111111-1111-4111-8111-111111111112";

  const subEng = "22222222-2222-4222-8222-222222222201";
  const subEgr = "22222222-2222-4222-8222-222222222202";
  const subMath = "22222222-2222-4222-8222-222222222203";
  const subSci = "22222222-2222-4222-8222-222222222204";
  const subSst = "22222222-2222-4222-8222-222222222205";
  const allSubjectIds = [subEng, subEgr, subMath, subSci, subSst];

  return {
    institution_settings: {
      id: 1,
      institution_name: "Enlight Coaching Centre",
      tagline: "Building strong foundations for a brighter future.",
      logo_url: "/images/enlight-logo.png",
      address: "Bhatirkupa Part One, Near MRC High School, Hailakandi, Assam 788170",
      phone_primary: "+91 80114 22499",
      phone_alternate: "+91 93651 34030",
      phone_discrepancy_confirmed: false,
      email: "info@enlightcoaching.in",
      academic_session: "2026-2027",
      default_monthly_fee_paise: 100000,
      default_fee_due_day: 10,
      receipt_prefix: "ENL-RCP",
      updated_at: now,
    },
    academic_programmes: [
      {
        id: progVI,
        class_code: "VI",
        class_label: "Class VI",
        sort_order: 6,
        description: "Foundation building with core subjects and conceptual clarity.",
        eligibility: "Students entering Class VI (CBSE / ASSEB)",
        is_active: true,
        subject_ids: allSubjectIds,
      },
      {
        id: progVII,
        class_code: "VII",
        class_label: "Class VII",
        sort_order: 7,
        description: "Strengthening core concepts and structured academic skills.",
        eligibility: "Students entering Class VII (CBSE / ASSEB)",
        is_active: true,
        subject_ids: allSubjectIds,
      },
      {
        id: progVIII,
        class_code: "VIII",
        class_label: "Class VIII",
        sort_order: 8,
        description: "Building analytical depth and readiness for higher secondary classes.",
        eligibility: "Students entering Class VIII (CBSE / ASSEB)",
        is_active: true,
        subject_ids: allSubjectIds,
      },
      {
        id: progIX,
        class_code: "IX",
        class_label: "Class IX",
        sort_order: 9,
        description: "Strong board examination foundation and disciplined assessment.",
        eligibility: "Students entering Class IX (CBSE / ASSEB)",
        is_active: true,
        subject_ids: allSubjectIds,
      },
      {
        id: progX,
        class_code: "X",
        class_label: "Class X",
        sort_order: 10,
        description: "Focused board examination preparation with regular doubt-clearing.",
        eligibility: "Students entering Class X (CBSE / ASSEB)",
        is_active: true,
        subject_ids: allSubjectIds,
      },
      {
        id: progXI,
        class_code: "XI",
        class_label: "Class XI",
        sort_order: 11,
        description: "Senior Secondary foundation with stream-specific academic guidance.",
        eligibility: "Students entering Class XI (CBSE / ASSEB / AHSEC)",
        is_active: true,
        subject_ids: [],
      },
      {
        id: progXII,
        class_code: "XII",
        class_label: "Class XII",
        sort_order: 12,
        description: "Senior Secondary board preparation with stream-focused instruction.",
        eligibility: "Students entering Class XII (CBSE / ASSEB / AHSEC)",
        is_active: true,
        subject_ids: [],
      },
    ],
    academic_streams: [
      {
        id: "66666666-6666-4666-8666-666666666601",
        name: "Science",
        code: "SCI-STR",
        description: "Physics, Chemistry, Mathematics / Biology and core languages.",
        is_active: false,
        sort_order: 1,
      },
      {
        id: "66666666-6666-4666-8666-666666666602",
        name: "Commerce",
        code: "COM-STR",
        description: "Accountancy, Business Studies, Economics and core languages.",
        is_active: false,
        sort_order: 2,
      },
      {
        id: "66666666-6666-4666-8666-666666666603",
        name: "Arts / Humanities",
        code: "ART-STR",
        description: "History, Political Science, Economics, Sociology and core languages.",
        is_active: false,
        sort_order: 3,
      },
    ],
    stream_subjects: [],
    subjects: [
      {
        id: subEng,
        name: "English",
        code: "ENG",
        description: "Reading comprehension, literature, and structured writing.",
        sort_order: 1,
        is_active: true,
      },
      {
        id: subEgr,
        name: "English Grammar",
        code: "EGR",
        description: "Core grammar, syntax, composition, and usage.",
        sort_order: 2,
        is_active: true,
      },
      {
        id: subMath,
        name: "Mathematics",
        code: "MATH",
        description: "Conceptual problem solving, algebra, geometry, and arithmetic.",
        sort_order: 3,
        is_active: true,
      },
      {
        id: subSci,
        name: "Science",
        code: "SCI",
        description: "Physics, Chemistry, and Biology fundamentals with clarity.",
        sort_order: 4,
        is_active: true,
      },
      {
        id: subSst,
        name: "Social Science",
        code: "SST",
        description: "History, Geography, Civics, and Economics.",
        sort_order: 5,
        is_active: true,
      },
    ],
    batches: [
      {
        id: "33333333-3333-4333-8333-333333333301",
        name: "Morning Batch (Classes VI–X)",
        programme_id: progVI,
        start_time: "07:00",
        end_time: "09:00",
        class_days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
        capacity: 30,
        teacher_name: null,
        monthly_fee_paise: 100000,
        is_active: true,
        archived_at: null,
        subject_ids: allSubjectIds,
      },
      {
        id: "33333333-3333-4333-8333-333333333302",
        name: "Evening Batch (Classes VI–X)",
        programme_id: progX,
        start_time: "15:00",
        end_time: "17:00",
        class_days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
        capacity: 30,
        teacher_name: null,
        monthly_fee_paise: 100000,
        is_active: true,
        archived_at: null,
        subject_ids: allSubjectIds,
      },
    ],
    students: [],
    admission_applications: [],
    monthly_fees: [],
    payments: [],
    scholarship_exams: [
      {
        id: "44444444-4444-4444-8444-444444444401",
        title: "Scholarship Test 2026",
        slug: "scholarship-test-2026",
        short_description:
          "Enlight Coaching Centre invites students of Classes VI to X to apply for the Scholarship Test 2026.",
        eligible_classes: "Classes VI – X",
        registration_open_at: "2026-03-01T00:00:00.000Z",
        registration_deadline: null,
        exam_datetime: null,
        venue: "Enlight Coaching Centre, Bhatirkupa Part One, Hailakandi",
        instructions:
          "Bring a valid school ID card and basic stationery. Report 20 minutes before the examination.",
        benefits: "Merit-based tuition fee concessions as per examination performance.",
        status: "registration_open",
        registration_fee_paise: 5000,
        upi_id: "8011422499-3@ybl",
        upi_recipient_name: "Enlight Coaching Centre",
        upi_payment_note: "Scholarship Registration",
        upi_recipient_confirmed: false,
        created_at: now,
        updated_at: now,
      },
    ],
    scholarship_applications: [],
    scholarship_popup_settings: {
      id: 1,
      is_enabled: true,
      exam_id: "44444444-4444-4444-8444-444444444401",
      poster_url: "/images/scholarship-banner.jpeg",
      title: "Scholarship Test 2026",
      description:
        "Limited seats available for our scholarship test. Apply now and showcase your potential.",
      cta_label: "Apply for Scholarship",
      start_at: null,
      end_at: null,
      delay_seconds: 2,
      updated_at: now,
    },
    announcements: [
      {
        id: "55555555-5555-4555-8555-555555555501",
        title: "Admissions Open for Classes VI–XII (2026–2027 Session)",
        description:
          "Enlight Coaching Centre is accepting applications for Classes VI–XII across Morning (7:00 AM–9:00 AM) and Evening (3:00 PM–5:00 PM) batches.",
        published_at: now,
        expires_at: null,
        attachment_url: null,
        is_published: true,
        created_at: now,
        updated_at: now,
      },
    ],
    website_content: {
      hero: {
        headline: "Building strong foundations for a brighter future.",
        description:
          "Structured academic learning and personalized guidance for students of Classes VI–XII in Hailakandi.",
        primaryCta: "Explore Academic Programmes",
        secondaryCta: "Apply for Admission",
      },
      about: {
        title: "About Enlight Coaching Centre",
        intro:
          "Enlight Coaching Centre provides quality education for students from Class VI to Class XII. We believe in nurturing young minds through structured, concept-based learning.",
        philosophy:
          "Our approach prioritizes conceptual clarity over rote learning, disciplined study habits with regular assessments, and small batch sizes so every student receives individual attention.",
        pillars: [
          {
            title: "Conceptual Clarity",
            description: "Deep understanding of core subjects rather than rote memorization.",
          },
          {
            title: "Disciplined Learning",
            description: "Structured curriculum and regular assessments to track progress.",
          },
          {
            title: "Small Batches",
            description: "Limited strength per class ensures individual attention and care.",
          },
          {
            title: "Student Support",
            description: "Doubt-clearing sessions and personalized academic guidance.",
          },
        ],
      },
      director: {
        name: "Murshidul Alom Laskar",
        designation: "Managing Director",
        photoUrl: "/images/director-murshidul.png",
        bio: "Murshidul Alom Laskar is the Managing Director of Enlight Coaching Centre. With years of experience in education and a passion for student development, he has built Enlight on the principles of quality, integrity, and excellence.",
        vision:
          "His vision is to create a learning environment where every student feels valued, understood, and capable of achieving their academic goals.",
        quote:
          "Education is not just about marks; it is about building confident, knowledgeable individuals ready to face the world.",
      },
      admissions_status: {
        isOpen: true,
        sessionLabel: "Academic Session 2026–2027",
        note: "Admissions are open for Classes VI–XII (CBSE, ASSEB & AHSEC).",
      },
      faqs: [
        {
          question: "Which classes and boards are supported at Enlight?",
          answer:
            "We offer structured coaching for Classes VI to XII covering CBSE, ASSEB, and Senior Secondary curricula.",
        },
        {
          question: "What are the available batch timings?",
          answer:
            "We currently run a Morning Batch (7:00 AM–9:00 AM) and an Evening Batch (3:00 PM–5:00 PM).",
        },
        {
          question: "How do I apply for admission?",
          answer:
            "You can submit an online admission application through our Admissions page or visit the centre at Bhatirkupa Part One, Near MRC High School, Hailakandi.",
        },
      ],
      social: {
        facebookUrl: "",
        instagramUrl: "",
      },
      seo: {
        siteTitle: "Enlight Coaching Centre | Classes VI–XII Academic Coaching, Hailakandi",
        metaDescription:
          "Enlight Coaching Centre in Hailakandi offers structured academic coaching for Classes VI–XII across Foundation, Secondary, Board Prep, and Senior Secondary programmes.",
      },
    },
    reminder_settings: {
      id: 1,
      is_enabled: false,
      days_before_due: 3,
      overdue_frequency_days: 3,
      send_time_ist: "10:00",
      preferred_channel: "manual",
      upcoming_template:
        "Dear {{guardian_name}}, monthly tuition fee of Rs. {{amount}} for {{student_name}} ({{month}}) is due on {{due_date}}. - Enlight Coaching Centre",
      due_today_template:
        "Dear {{guardian_name}}, monthly tuition fee of Rs. {{amount}} for {{student_name}} ({{month}}) is due today. - Enlight Coaching Centre",
      overdue_template:
        "Dear {{guardian_name}}, monthly tuition fee of Rs. {{amount}} for {{student_name}} ({{month}}) is overdue. Kindly clear at your earliest convenience. - Enlight Coaching Centre",
      updated_at: now,
    },
    communication_logs: [],
    audit_logs: [],
  };
}

export function readLocalDb(): LocalDatabase {
  try {
    if (fs.existsSync(DB_PATH)) {
      const raw = fs.readFileSync(DB_PATH, "utf-8");
      return JSON.parse(raw) as LocalDatabase;
    }
  } catch {
    // Re-seed if corrupt
  }
  const initial = getInitialVerifiedDatabase();
  writeLocalDb(initial);
  return initial;
}

export function writeLocalDb(db: LocalDatabase): void {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf-8");
}

export function resetLocalDb(): LocalDatabase {
  const initial = getInitialVerifiedDatabase();
  writeLocalDb(initial);
  return initial;
}
