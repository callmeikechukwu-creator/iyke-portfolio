"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import Aperture from "./Aperture";
import ContactSheet from "./ContactSheet";
import styles from "./MaintenanceExperience.module.css";

const layer = (name: string) => `/illustrations/maintenance/${name}.png`;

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
      }, calm ? 1200 : 4600),
      window.setTimeout(() => setStage("done"), calm ? 1250 : 6200),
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
        <div className={`${styles.intro} ${stage === "land" ? styles.land : ""}`} role="status">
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
      <main>
        <div className={styles.art} role="img" aria-label="A browser window with a warning triangle, wrench and gears">
          <Image className={styles.back} src={layer("backdrop")} alt="" width={630} height={430} priority unoptimized />
          <span className={styles.glow} />
          <Image className={styles.big} style={{ transformOrigin: "58.65% 33.14%" }} src={layer("gear-large")} alt="" width={630} height={430} priority unoptimized />
          <Image className={styles.small} style={{ transformOrigin: "86.35% 56.28%" }} src={layer("gear-small")} alt="" width={630} height={430} priority unoptimized />
          <Image className={styles.front} src={layer("front")} alt="" width={630} height={430} priority unoptimized />
        </div>
        <h1>A new chapter is taking shape.</h1>
        <p>This space is being rebuilt into a more considered home for my work, writing and projects. The next version is underway.</p>
        <button ref={trigger} type="button" className={styles.cta} onClick={() => setOpen(true)}>Get in touch</button>
      </main>
      {open && <ContactSheet preview={preview} onClose={closed} />}
    </div>
  );
}
