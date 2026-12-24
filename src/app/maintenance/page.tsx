import type { Metadata } from "next";
import MaintenanceExperience from "@/components/maintenance/MaintenanceExperience";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "A new chapter is taking shape", description: "This space is being rebuilt into a more considered home for my work, writing and projects.", robots: { index: false, follow: false, googleBot: { index: false, follow: false } } };
export default function MaintenancePage() { return <MaintenanceExperience preview={process.env.VERCEL_ENV !== "production"} />; }
