export type WorkflowStage =
  | "Vendor"
  | "Super Admin & Operation"
  | "University"
  | "Offer Received"
  | "Commission Statement"
  | "Review & Settlement";

export type StudentAppStatus =
  | "Pending Verification"
  | "Resubmit Requested"
  | "Verified by GEA-SK"
  | "Approved Offers"
  | "Rejected"
  | "Draft";

export interface PartnerPayoutRule {
  id: string;
  levelOrProgram: string;
  commissionType: "Fixed" | "Percentage";
  amountOrRate: string;
  currency: string;
  notes?: string;
}

export interface PartnerRecord {
  id: string;
  partnerCode: string; // GST-style Partner ID e.g. GEA-IN-26-P001
  name: string;
  contactPerson: string;
  email: string;
  contactNumber1: string;
  contactNumber2?: string;
  district: string;
  city: string;
  state: string;
  country: string;
  address?: string;
  website?: string;
  bankDetails: {
    bankName: string;
    accountHolder: string;
    accountNumber: string;
    ifscSwift: string;
    branch: string;
  };
  agreement: {
    title: string;
    signedDate: string;
    fileName: string;
    referenceLink: string;
    status: "Signed" | "Pending";
  };
  payoutSheet: PartnerPayoutRule[];
}

export interface SingleEntryDocument {
  id: string;
  slotKey: string;
  label: string;
  fileName: string;
  sizeLabel: string;
  previewUrl?: string;
  driveWebUrl?: string;
  sha256Hash: string;
  storageKey: string;
  uploadedByRole: "vendor" | "master" | "operation";
  uploadedAt: string;
  verifiedByOps: boolean;
  sharedWithUniversity: boolean;
}

export interface MailTrackEntry {
  id: string;
  applicationId?: string;
  appRef?: string;
  fromRole: "Vendor" | "Super Admin" | "Operation" | "University";
  fromEmail: string;
  toRole: "Vendor" | "Central (Super Admin & Operation)" | "University";
  toEmail: string;
  ccCentral: boolean;
  ccEmail?: string;
  subject: string;
  bodyPreview: string;
  status: "Queued" | "Sent" | "Delivered" | "Opened";
  sentAt: string;
  openedAt?: string;
}

export interface CrmStudentApplication {
  id: string;
  appRef: string; // GST-style Unique Application ID e.g. GEA-26-P001-SE-0001
  partnerId: string;
  partnerCode: string;
  vendorName: string;
  applyingAgentName?: string;
  createdAt: string;
  updatedAt: string;
  status: StudentAppStatus;
  workflowStage: WorkflowStage;
  referenceLink: string; // Shared Drive / Folder reference visible in Vendor & Master Console
  offerStatus?:
    | "Pending"
    | "Conditional Offer"
    | "Unconditional Offer"
    | "More Docs Requested"
    | "Rejected";
  offerLetterName?: string;
  offerLetterUrl?: string;
  offerConditions?: string;
  enrolledAt?: string;
  universityNotes?: string;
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
  destinationCountry: string;
  studyLevel: string;
  programName: string;
  targetIntake: string;
  specialRequests?: string;
  // 4. Single-Entry Documents
  documents: SingleEntryDocument[];
}

export interface StudentInvoiceRecord {
  id: string;
  invoiceNumber: string;
  invoiceDate: string;
  applicationId?: string;
  appRef?: string;
  studentName?: string;
  partnerId: string;
  partnerCode: string;
  vendorName: string;
  subVendorName?: string;
  particular: string;
  amountInvoiced: number;
  amountReceivedFromStudent: number;
  currency: string;
  paymentStatus:
    | "Pending Reconciliation"
    | "Partially Paid"
    | "Reconciled"
    | "Paid";
  invoicePdfName: string;
  invoicePdfUrl?: string;
  receiptFileName?: string;
  reconciliationNote?: string;
  createdAt: string;
  updatedAt: string;
  createdByRole: "vendor" | "master";
}

export interface CommissionStatementRecord {
  id: string;
  statementNumber: string;
  applicationId: string;
  appRef: string;
  studentName: string;
  universityName: string;
  partnerId: string;
  partnerCode: string;
  vendorName: string;
  tuitionFee: number;
  grossCommission: number;
  partnerSharePercent: number;
  commissionAmount: number; // Partner share payable to Vendor
  geaNetMargin: number; // Super Admin retained margin
  currency: string;
  stage:
    | "Offer Received"
    | "Commission Statement"
    | "Under Review"
    | "Settled";
  settlementRef?: string;
  updatedAt: string;
}

export interface CrmNotification {
  id: string;
  title: string;
  message: string;
  appRef?: string;
  targetRoles: Array<"master_admin" | "vendor" | "operation" | "university">;
  readByRoles: Array<"master_admin" | "vendor" | "operation" | "university">;
  createdAt: string;
  href: string;
}

export interface AuditTrailEntry {
  id: string;
  actorName: string;
  actorRole: "Super Admin" | "Vendor" | "Operation" | "University";
  action: string;
  targetType:
    | "Application"
    | "Document"
    | "Invoice"
    | "Commission"
    | "Partner"
    | "MasterData";
  targetRef: string;
  summary: string;
  timestamp: string;
}

export interface MasterCountry {
  id: string;
  name: string;
  isoCode: string;
  currency: string;
  active: boolean;
}

export interface MasterCourse {
  id: string;
  universityId: string;
  universityName: string;
  country: string;
  studyLevel: string;
  courseName: string;
  annualTuition: number;
  currency: string;
  grossCommissionPercent: number;
  partnerSharePercent: number;
  active: boolean;
}

export interface MasterExpenseRecord {
  id: string;
  date: string;
  particular: string;
  category: "Institution Payout" | "Sub Vendor Payout" | "Operating Expense";
  amount: number;
  currency: string;
  status: "Pending" | "Paid";
  invoiceRef?: string;
}

export interface MasterIncomeRecord {
  id: string;
  date: string;
  particular: string;
  stream: "Central" | "Local";
  amount: number;
  currency: string;
  status: "Pending" | "Received";
}

export interface CrmChatMessage {
  id: string;
  senderName: string;
  senderRole: "vendor" | "admin" | "operation" | "university";
  body: string;
  sentAt: string;
  attachmentName?: string;
  gchatSynced?: boolean;
}

export interface CrmChatThread {
  id: string;
  partnerId?: string;
  recipient: string;
  subject: string;
  channel: "CRM + Google Chat" | "Internal CRM";
  updatedAt: string;
  unread: boolean;
  messages: CrmChatMessage[];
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
  partnerCode: string;
  vendorName: string;
  contactPerson: string;
  contactNumber1: string;
  contactNumber2: string;
  vendorEmail: string;
  website: string;
  address: string;
  district: string;
  city: string;
  stateProvince: string;
  country: string;
  logoFileName?: string;
}

export interface MasterUniversity {
  id: string;
  name: string;
  city: string;
  country: string;
  levels: string[];
  intakes: string[];
  tuitionRange: string;
  admissionsEmail?: string;
  coursesByLevel: Record<string, string[]>;
  active: boolean;
}

export interface OperationFollowUpNote {
  id: string;
  applicationId: string;
  appRef: string;
  studentName: string;
  targetRole: "Vendor" | "University" | "Internal";
  note: string;
  followUpDate: string;
  status: "Open" | "Done";
  createdBy: string;
  createdAt: string;
}
