import { z } from "zod";

export const applicationWizardSchema = z
  .object({
    applicationType: z.enum([
      "Company Registration",
      "Student Dossier",
      "B2B Partner Case",
    ]),
    title: z
      .string()
      .trim()
      .min(3, "Enter an application title"),
    assignSubVendorId: z.string().optional(),
    b2bScopeSummary: z.string().optional(),

    // Student Dossier fields (shown ONLY when applicationType === "Student Dossier")
    studentFullName: z.string().optional(),
    dateOfBirth: z.string().optional(),
    gender: z.string().optional(),
    nationality: z.string().optional(),
    fatherName: z.string().optional(),
    motherName: z.string().optional(),
    studentPhone: z.string().optional(),
    studentEmail: z.string().optional(),
    studentAddress: z.string().optional(),
    passportOrIdNumber: z.string().optional(),
    studentReferenceId: z.string().optional(),
    institutionOrProgram: z.string().optional(),
    academicYear: z.string().optional(),
    previousQualification: z.string().optional(),
    marksheetScoreSummary: z.string().optional(),

    // Company Registration fields (shown ONLY when applicationType === "Company Registration")
    legalEntityName: z.string().optional(),
    registrationNumber: z.string().optional(),
    incorporationDate: z.string().optional(),
    country: z.string().optional(),
    companyAddress: z.string().optional(),
    website: z.string().optional(),
    contactName: z.string().optional(),
    contactEmail: z.string().optional(),
    contactPhone: z.string().optional(),
    authorizedSignatory: z.string().optional(),
    businessType: z.string().optional(),
    annualTurnover: z.string().optional(),

    // Partner Case fields (shown ONLY when applicationType === "B2B Partner Case")
    partnerName: z.string().optional(),
    tradeLicenseNumber: z.string().optional(),
    partnerCountry: z.string().optional(),
    partnerContactName: z.string().optional(),
    partnerContactEmail: z.string().optional(),
    partnerContactPhone: z.string().optional(),
    operatingRegion: z.string().optional(),
    partnershipTier: z.string().optional(),
    serviceScope: z.string().optional(),

    // Bank & Payout Details (Step 2)
    bankName: z.string().trim().min(2, "Enter bank name"),
    accountHolderName: z.string().trim().min(2, "Enter account holder name"),
    accountOrIban: z
      .string()
      .trim()
      .min(6, "Enter account number or IBAN"),
    swiftCode: z.string().trim().min(4, "Enter SWIFT or BIC code"),
    taxOrVatId: z.string().trim().min(3, "Enter Tax or VAT ID"),
    payoutCurrency: z.enum(["USD", "EUR", "GBP", "SEK"]),
  })
  .superRefine((data, ctx) => {
    if (data.applicationType === "Student Dossier") {
      const requiredStudent: Array<[keyof typeof data, string]> = [
        ["studentFullName", "Enter student full name"],
        ["dateOfBirth", "Enter date of birth"],
        ["nationality", "Enter nationality"],
        ["fatherName", "Enter father's name"],
        ["motherName", "Enter mother's name"],
        ["studentPhone", "Enter phone number"],
        ["studentEmail", "Enter email address"],
        ["studentAddress", "Enter address"],
        ["passportOrIdNumber", "Enter ID or passport number"],
        ["institutionOrProgram", "Enter university / program"],
        ["previousQualification", "Enter previous qualification"],
        ["marksheetScoreSummary", "Enter marksheet score / GPA"],
      ];
      for (const [field, msg] of requiredStudent) {
        const val = data[field];
        if (typeof val !== "string" || val.trim().length < 2) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: [field],
            message: msg,
          });
        }
      }
    }

    if (data.applicationType === "Company Registration") {
      const requiredCompany: Array<[keyof typeof data, string]> = [
        ["legalEntityName", "Enter legal company name"],
        ["registrationNumber", "Enter registration / tax ID"],
        ["country", "Enter country"],
        ["companyAddress", "Enter registered address"],
        ["contactName", "Enter primary contact name"],
        ["contactEmail", "Enter contact email"],
        ["contactPhone", "Enter contact phone"],
        ["businessType", "Enter business type"],
      ];
      for (const [field, msg] of requiredCompany) {
        const val = data[field];
        if (typeof val !== "string" || val.trim().length < 2) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: [field],
            message: msg,
          });
        }
      }
    }

    if (data.applicationType === "B2B Partner Case") {
      const requiredPartner: Array<[keyof typeof data, string]> = [
        ["partnerName", "Enter partner organization name"],
        ["tradeLicenseNumber", "Enter trade license number"],
        ["partnerCountry", "Enter country"],
        ["partnerContactName", "Enter contact name"],
        ["partnerContactEmail", "Enter contact email"],
        ["operatingRegion", "Enter operating region"],
        ["serviceScope", "Enter service scope"],
      ];
      for (const [field, msg] of requiredPartner) {
        const val = data[field];
        if (typeof val !== "string" || val.trim().length < 2) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: [field],
            message: msg,
          });
        }
      }
    }
  });

export type ApplicationWizardValues = z.infer<typeof applicationWizardSchema>;
