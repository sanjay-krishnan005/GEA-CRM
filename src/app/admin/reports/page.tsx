import type { Metadata } from "next";
import {
  APPLICATION_ACTIVITY_SERIES,
  MOCK_APPLICATIONS,
} from "@/features/applications/mock-applications";
import { PageHeader } from "@/components/common/page-header";
import { ActivityChart } from "@/components/dashboard/activity-chart";
import { StatusOverviewCard } from "@/components/dashboard/status-overview-card";

export const metadata: Metadata = { title: "Compliance Reports" };

export default function AdminReportsPage() {
  const total = MOCK_APPLICATIONS.length;
  const rows = [
    {
      label: "Approved",
      count: MOCK_APPLICATIONS.filter((a) => a.status === "Approved").length,
      total,
      barColorClass: "bg-[#237A43]",
      badgeBgClass: "bg-[#DDF3E3]",
      badgeTextClass: "text-[#237A43]",
    },
    {
      label: "Under Review",
      count: MOCK_APPLICATIONS.filter((a) => a.status === "Under Review").length,
      total,
      barColorClass: "bg-[#315FB8]",
      badgeBgClass: "bg-[#E6EEFF]",
      badgeTextClass: "text-[#315FB8]",
    },
    {
      label: "Awaiting Clarification",
      count: MOCK_APPLICATIONS.filter(
        (a) => a.status === "Awaiting Clarification"
      ).length,
      total,
      barColorClass: "bg-[#9A6819]",
      badgeBgClass: "bg-[#FFF0D6]",
      badgeTextClass: "text-[#9A6819]",
    },
    {
      label: "Rejected",
      count: MOCK_APPLICATIONS.filter((a) => a.status === "Rejected").length,
      total,
      barColorClass: "bg-[#B42318]",
      badgeBgClass: "bg-[#FCE8E8]",
      badgeTextClass: "text-[#B42318]",
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & SLA Analytics"
        description="Aggregate submission velocity, clarification turnaround, and verification throughput."
      />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ActivityChart
            title="Six-Month Throughput"
            subtitle="Submitted vs. approved dossiers"
            data={APPLICATION_ACTIVITY_SERIES}
            variant="bar"
          />
        </div>
        <div className="lg:col-span-5">
          <StatusOverviewCard
            title="Outcome Distribution"
            subtitle="Across current 2026 application cycle"
            rows={rows}
          />
        </div>
      </div>
    </div>
  );
}
