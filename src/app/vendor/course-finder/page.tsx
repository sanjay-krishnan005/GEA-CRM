import type { Metadata } from "next";
import { VendorCourseFinderView } from "@/features/vendor-portal/vendor-course-finder";

export const metadata: Metadata = { title: "Course Finder" };

export default function VendorCourseFinderPage() {
  return <VendorCourseFinderView />;
}
