"use client";

import { useEffect, useRef, useState } from "react";
import Aperture from "./Aperture";
import ContactSheet from "./ContactSheet";
import Welcome from "./Welcome";
import styles from "./MaintenanceExperience.module.css";

export default function MaintenanceExperience({ preview }: { preview: boolean }) {
  const [stage, setStage] = useState<"intro" | "land" | "done">("intro");
  const [open, setOpen] = useState(false);
  const large = useRef<SVGSVGElement>(null);
  const small = useRef<SVGSVGElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timers = [
      window.setTimeout(() => {
        const from = large.current?.getBoundingClientRect();
        const to = small.current?.getBoundingClientRect();
        if (from && to && large.current) large.current.style.transform = `translate(${to.left - from.left}px,${to.top - from.top}px) scale(${to.width / from.width})`;
        setStage("land");
      }, calm ? 300 : 1400),
      window.setTimeout(() => setStage("done"), calm ? 350 : 2400),
    ];
    return () => timers.forEach(window.clearTimeout);
  }, []);

  const closed = () => {
    setOpen(false);
    trigger.current?.focus();
  };

  return (
    <div className={`${styles.root} ${stage === "done" ? styles.open : ""}`} data-maintenance-page>
      {stage !== "done" && (
        <div className={`${styles.intro} ${stage === "land" ? styles.land : ""}`} role="status" onClick={() => setStage("done")}>
          <Aperture ref={large} />
          <p>Welcome. I’m glad you’re here.</p>
        </div>
      )}
      <header className={styles.header}>
        <div className={styles.brand} style={stage === "done" ? undefined : { visibility: "hidden" }}>
          <Aperture ref={small} />
          <span>Ikechukwu Alaeto</span>
        </div>
      </header>
      <Welcome button={trigger} onContact={() => setOpen(true)} />
      {open && <ContactSheet preview={preview} onClose={closed} />}
    </div>
  );
}
