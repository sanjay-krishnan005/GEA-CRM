import { z } from "zod";

export const createVendorSchema = z.object({
  companyName: z.string().min(2, "Company legal name is required"),
  registrationNumber: z.string().min(3, "Registration / Tax ID is required"),
  primaryContactName: z.string().min(2, "Primary contact name is required"),
  primaryContactEmail: z.string().email("Enter a valid corporate email"),
  country: z.string().min(2, "Country is required"),
  industrySector: z.string().min(2, "Industry sector is required"),
});

export type CreateVendorFormValues = z.infer<typeof createVendorSchema>;
