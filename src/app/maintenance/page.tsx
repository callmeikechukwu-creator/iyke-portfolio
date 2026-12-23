import type { Metadata } from "next";
import DraftingSculpture from "@/components/maintenance/DraftingSculpture";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "A new chapter is taking shape",
  description:
    "This personal website is being rebuilt into a more considered home for work, writing and projects.",
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
};

export default function MaintenancePage() {
  return (
    <div className={styles.shell} data-maintenance-page>
      <div className={styles.frame}>
        <header className={styles.header}>
          <a className={styles.wordmark} href="/" aria-label="Iyke home">
            <span className={styles.wordmarkMark}>I.</span>
            <span className={styles.wordmarkText}>IYKE</span>
          </a>
          <span className={styles.headerNote}>PERSONAL DIGITAL HOME</span>
        </header>

        <main className={styles.main}>
          <section className={styles.copy} aria-labelledby="maintenance-title">
            <p className={styles.eyebrow}>
              <span className={styles.statusDot} aria-hidden="true" />
              A NEW CHAPTER IN PROGRESS
            </p>

            <h1 id="maintenance-title">
              A new chapter
              <br />
              is taking <span>shape.</span>
            </h1>

            <p className={styles.description}>
              This space is being rebuilt into a more considered home for my
              work, writing and projects. The next version is underway.
            </p>

            <div className={styles.progress} aria-label="Website status">
              <span className={styles.progressRule} aria-hidden="true" />
              <span>IN THE WORKS</span>
              <span className={styles.progressDivider} aria-hidden="true" />
              <span>BACK SOON</span>
            </div>
          </section>

          <div className={styles.artwork}>
            <DraftingSculpture />
            <p className={styles.artworkCaption}>
              <span>01 / 03</span>
              <span>THE WORK OF BECOMING</span>
            </p>
          </div>
        </main>

        <footer className={styles.footer}>
          <span>INDEPENDENT BY DESIGN.</span>
          <span>NEW THINGS ARE TAKING FORM.</span>
          <span className={styles.footerIndex}>© IYKE</span>
        </footer>
      </div>
    </div>
  );
}
