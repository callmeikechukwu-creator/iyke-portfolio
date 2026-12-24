import type { Metadata } from "next";
import MaintenanceExperience from "@/components/maintenance/MaintenanceExperience";
import styles from "./page.module.css";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "A new chapter is taking shape", description: "This space is being rebuilt into a more considered home for my work, writing and projects.", robots: { index: false, follow: false, googleBot: { index: false, follow: false } } };
export default function MaintenancePage() { return <main className={styles.shell}><MaintenanceExperience /></main>; }
