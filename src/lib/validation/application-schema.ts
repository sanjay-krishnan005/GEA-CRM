import { z } from "zod";

export const wizardStep1Schema = z.object({
  legalEntityName: z
    .string()
    .trim()
    .min(2, "Please enter your legal company name"),
  registrationNumber: z
    .string()
    .trim()
    .min(3, "Please enter your company registration or tax ID"),
  country: z.string().trim().min(2, "Please enter your country"),
  contactName: z
    .string()
    .trim()
    .min(2, "Please enter a primary contact name"),
  contactEmail: z
    .string()
    .trim()
    .email("Please enter a valid work email address"),
});

export const wizardStep2Schema = z.object({
  title: z
    .string()
    .trim()
    .min(4, "Please give this application a clear title (at least 4 characters)"),
  businessCategory: z
    .string()
    .trim()
    .min(2, "Please select or enter a business category"),
  operatingRegion: z
    .string()
    .trim()
    .min(2, "Please enter your operating region"),
  b2bScopeSummary: z
    .string()
    .trim()
    .min(10, "Please describe your B2B services or products (at least 10 characters)"),
  assignSubVendorId: z.string().optional(),
});

export const wizardStep3Schema = z.object({
  paymentType: z
    .string()
    .trim()
    .min(2, "Please choose a payment type"),
  paymentAmountUsd: z.coerce
    .number()
    .min(1, "Please enter an amount greater than $0"),
  paymentMethod: z
    .string()
    .trim()
    .min(2, "Please choose a payment method"),
  paymentReference: z.string().optional(),
});

export const applicationWizardSchema = wizardStep1Schema
  .merge(wizardStep2Schema)
  .merge(wizardStep3Schema);

export type ApplicationWizardValues = z.infer<typeof applicationWizardSchema>;
