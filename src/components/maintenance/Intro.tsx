import { useEffect } from "react";
import Aperture from "./Aperture";
import s from "./Intro.module.css";

export default function Intro({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(onDone, calm ? 0 : 1850);
    return () => window.clearTimeout(timer);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className={s.intro} onClick={onDone} aria-hidden="true">
      <svg className={s.veil}>
        <mask id="lens"><rect width="100%" height="100%" fill="#fff" /><circle className={s.hole} cx="50%" cy="50%" r="30" /></mask>
        <rect width="100%" height="100%" fill="#070b1c" mask="url(#lens)" />
      </svg>
      <span className={s.mark}><Aperture /></span>
    </div>
  );
}
