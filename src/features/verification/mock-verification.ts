import { MOCK_APPLICATIONS } from "@/features/applications/mock-applications";
import { projectAnonymizedCase } from "@/lib/permissions/rbac";
import type { AnonymizedVerificationCase, VerificationReviewer } from "@/types/crm";

export const MOCK_REVIEWERS: VerificationReviewer[] = [
  {
    id: "ver-01",
    reviewerCode: "C-01",
    fullName: "Reviewer C-01 (S. Lindholm)",
    email: "c01.verify@gea-sk.com",
    specialization: "Energy & Critical Infrastructure",
    activeAssignments: 3,
    completedReviews: 29,
    avgTurnaroundHours: 18,
    status: "Available",
  },
  {
    id: "ver-02",
    reviewerCode: "C-02",
    fullName: "Reviewer C-02 (K. Takahashi)",
    email: "c02.verify@gea-sk.com",
    specialization: "Hardware & Export Controls",
    activeAssignments: 4,
    completedReviews: 41,
    avgTurnaroundHours: 14,
    status: "Available",
  },
  {
    id: "ver-04",
    reviewerCode: "C-04",
    fullName: "Reviewer C-04 (A. Moreau)",
    email: "c04.verify@gea-sk.com",
    specialization: "Cold-Chain, MedTech & B2B Compliance",
    activeAssignments: 3,
    completedReviews: 34,
    avgTurnaroundHours: 16,
    status: "Available",
  },
];

/**
 * Returns strictly anonymized cases assigned to Reviewer C-04 (or all assigned verification cases)
 * without exposing vendor names, vendor IDs, or contact emails.
 */
export function getAssignedAnonymizedCases(): AnonymizedVerificationCase[] {
  return MOCK_APPLICATIONS.filter(
    (app) => app.assignedReviewerId !== undefined && app.status !== "Draft"
  ).map((app, index) => projectAnonymizedCase(app, index));
}
