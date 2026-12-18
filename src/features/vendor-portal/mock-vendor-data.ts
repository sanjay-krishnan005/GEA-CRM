export type StudentAppStatus =
  | "Pending Verification"
  | "Resubmit Requested"
  | "Verified by GEA-SK"
  | "Approved Offers"
  | "Rejected"
  | "Draft";

export interface StudentApplicationRecord {
  id: string;
  appRef: string;
  createdAt: string;
  updatedAt: string;
  status: StudentAppStatus;
  // 1. Personal Details
  firstName: string;
  lastName: string;
  passportNumber: string;
  dateOfBirth: string;
  gender: string;
  nationality: string;
  studentEmail: string;
  primaryContactNo: string;
  secondaryContactNo?: string;
  permanentAddress: string;
  // 2. Academic Background
  highestQualification: string;
  institutionName: string;
  fieldMajor: string;
  yearOfPassing: string;
  marksScore: string;
  englishTestType?:
    | "IELTS"
    | "TOEFL"
    | "PTE"
    | "Duolingo"
    | "MOI"
    | "Not Taken Yet";
  englishTestScore?: string;
  ieltsDetails?: {
    testVariant: "Academic" | "UKVI" | "General Training";
    overallBand: string;
    listening: string;
    reading: string;
    writing: string;
    speaking: string;
    trfNumber?: string;
    testDate?: string;
  };
  academicNotes?: string;
  // 3. Application Preferences
  universityId: string;
  universityName: string;
  studyLevel: string;
  programName: string;
  targetIntake: string;
  specialRequests?: string;
  // 4. Documents
  documents: Array<{
    slotKey: string;
    label: string;
    fileName: string;
    sizeLabel: string;
  }>;
}

export interface PartnerUniversityCatalog {
  id: string;
  name: string;
  country: string;
  city: string;
  tuitionRange: string;
  levels: string[];
  coursesByLevel: Record<string, string[]>;
  intakes: string[];
}

export interface VendorConversationMessage {
  id: string;
  senderName: string;
  senderRole: "vendor" | "admin";
  body: string;
  sentAt: string;
  attachmentName?: string;
}

export interface VendorConversationThread {
  id: string;
  recipient: string;
  subject: string;
  updatedAt: string;
  unread: boolean;
  messages: VendorConversationMessage[];
}

export interface VendorLoginEntry {
  id: string;
  dateLabel: string;
  timeAndIp: string;
  device: string;
  status: "Success" | "Blocked";
}

export interface VendorPortalProfile {
  fullName: string;
  email: string;
  roleLabel: string;
  timezone: string;
  avatarInitials: string;
  vendorName: string;
  contactPerson: string;
  contactNumber1: string;
  contactNumber2: string;
  vendorEmail: string;
  website: string;
  address: string;
  city: string;
  stateProvince: string;
  country: string;
  logoFileName?: string;
}

export const INITIAL_VENDOR_PROFILE: VendorPortalProfile = {
  fullName: "Bhavesh Rihan",
  email: "infofewwel@gmail.com",
  roleLabel: "Vendor",
  timezone: "IST (Asia/Kolkata)",
  avatarInitials: "BR",
  vendorName: "Gea-sk",
  contactPerson: "Bhavesh Rihan",
  contactNumber1: "9445693613",
  contactNumber2: "+91 00000 00000",
  vendorEmail: "infofewwel@gmail.com",
  website: "https://example.com",
  address: "",
  city: "Tamil Nadu",
  stateProvince: "",
  country: "India",
};

export const PARTNER_UNIVERSITIES: PartnerUniversityCatalog[] = [
  {
    id: "uni-tue",
    name: "Technical University of Munich (TUM)",
    country: "Germany",
    city: "Munich",
    tuitionRange: "€0 – €3,000 / sem",
    levels: ["Bachelor's Degree", "Master's Degree"],
    coursesByLevel: {
      "Bachelor's Degree": ["BSc Computer Science", "BSc Mechanical Engineering"],
      "Master's Degree": ["MSc Data Engineering & Analytics", "MSc Robotics & AI"],
    },
    intakes: ["Winter 2026 (Oct)", "Summer 2027 (Apr)"],
  },
  {
    id: "uni-kth",
    name: "KTH Royal Institute of Technology",
    country: "Sweden",
    city: "Stockholm",
    tuitionRange: "SEK 155,000 / yr",
    levels: ["Bachelor's Degree", "Master's Degree"],
    coursesByLevel: {
      "Bachelor's Degree": ["BSc Information & Communication Technology"],
      "Master's Degree": ["MSc Data Systems", "MSc Sustainable Energy Engineering"],
    },
    intakes: ["Autumn 2026 (Aug)", "Spring 2027 (Jan)"],
  },
  {
    id: "uni-imperial",
    name: "Imperial College London",
    country: "United Kingdom",
    city: "London",
    tuitionRange: "£36,500 / yr",
    levels: ["Bachelor's Degree", "Master's Degree", "Foundation Year"],
    coursesByLevel: {
      "Foundation Year": ["International Science Foundation"],
      "Bachelor's Degree": ["BEng Computing", "BSc Biotechnology"],
      "Master's Degree": ["MSc Business Analytics", "MSc Computing (AI & ML)"],
    },
    intakes: ["September 2026", "January 2027"],
  },
];

/** Single clean mock student dossier so lists & reports are immediately testable without clutter */
export const INITIAL_STUDENT_APPLICATIONS: StudentApplicationRecord[] = [
  {
    id: "app-0001",
    appRef: "APP-2026-0001",
    createdAt: "2026-12-17T10:15:00Z",
    updatedAt: "2026-12-17T14:30:00Z",
    status: "Pending Verification",
    firstName: "Aarav",
    lastName: "Deshmukh",
    passportNumber: "Z4829104",
    dateOfBirth: "2003-04-18",
    gender: "Male",
    nationality: "India",
    studentEmail: "aarav.deshmukh@example.edu",
    primaryContactNo: "+91 98204 11840",
    secondaryContactNo: "+91 98204 11841",
    permanentAddress: "42 Koregaon Park, Pune, Maharashtra, India",
    highestQualification: "Bachelor of Technology (Computer Engineering)",
    institutionName: "Pune Institute of Technology",
    fieldMajor: "Computer Science & Engineering",
    yearOfPassing: "2025",
    marksScore: "CGPA 8.9 / 10 (89.4%)",
    englishTestType: "IELTS",
    englishTestScore: "IELTS 7.5",
    ieltsDetails: {
      testVariant: "Academic",
      overallBand: "7.5",
      listening: "8.0",
      reading: "7.5",
      writing: "7.0",
      speaking: "7.5",
      trfNumber: "25IN482910AD",
      testDate: "2026-02-14",
    },
    academicNotes: "No academic gaps or backlogs.",
    universityId: "uni-kth",
    universityName: "KTH Royal Institute of Technology",
    studyLevel: "Master's Degree",
    programName: "MSc Data Systems",
    targetIntake: "Autumn 2026 (Aug)",
    specialRequests: "Merit tuition scholarship consideration requested.",
    documents: [
      {
        slotKey: "passport",
        label: "Passport Copy (First & Address Pages)",
        fileName: "Aarav_Passport_Scan.pdf",
        sizeLabel: "1.4 MB",
      },
      {
        slotKey: "english",
        label: "English Language Certificate",
        fileName: "Aarav_IELTS_TRF.pdf",
        sizeLabel: "620 KB",
      },
    ],
  },
];

export const INITIAL_VENDOR_CONVERSATIONS: VendorConversationThread[] = [
  {
    id: "conv-01",
    recipient: "GEA-SK Administration",
    subject: "Welcome to GEA-SK Vendor Admissions Portal",
    updatedAt: "17 Dec 2026 · 14:30 IST",
    unread: true,
    messages: [
      {
        id: "msg-01",
        senderName: "GEA-SK Administration",
        senderRole: "admin",
        body: "Welcome Gea-sk. Use this inbox for application clarifications, university document checks, or visa support.",
        sentAt: "17 Dec 2026 · 14:30 IST",
      },
    ],
  },
];

export const INITIAL_LOGIN_HISTORY: VendorLoginEntry[] = [
  {
    id: "log-01",
    dateLabel: "17 Dec 2026",
    timeAndIp: "20:42 IST • 49.204.112.155",
    device: "Chrome on Windows 11",
    status: "Success",
  },
];
