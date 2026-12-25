"use client";

import { useState } from "react";
import ContactHub from "./ContactHub";
import Intro from "./Intro";
import Welcome from "./Welcome";
import styles from "./MaintenanceExperience.module.css";

export default function MaintenanceExperience({ preview }: { preview: boolean }) {
  const [intro, setIntro] = useState(true);
  return (
    <div className={styles.root} data-maintenance-page>
      {intro && <Intro onDone={() => setIntro(false)} />}
      <Welcome />
      <ContactHub preview={preview} />
    </div>
  );
}
