import Aperture from "./Aperture";
import s from "./Portrait.module.css";

// Set NEXT_PUBLIC_PORTRAIT_URL to the photo's iyke-storage link.
const photo = process.env.NEXT_PUBLIC_PORTRAIT_URL;

// A soft twelve-lobed frame, in 0–1 units so it scales with the box.
const shape = Array.from({ length: 144 }, (_, i) => {
  const a = (i / 144) * Math.PI * 2;
  const r = 0.47 + 0.028 * Math.cos(a * 12);
  return `${i ? "L" : "M"}${(0.5 + r * Math.cos(a)).toFixed(4)} ${(0.5 + r * Math.sin(a)).toFixed(4)}`;
}).join("") + "Z";

export default function Portrait() {
  return (
    <div className={s.wrap}>
      <svg width="0" height="0" aria-hidden="true">
        <clipPath id="portrait-shape" clipPathUnits="objectBoundingBox"><path d={shape} /></clipPath>
      </svg>
      <svg className={s.ring} viewBox="-0.03 -0.03 1.06 1.06" aria-hidden="true"><path d={shape} /></svg>
      <div className={s.frame}>
        {photo ? <img src={photo} alt="Ikechukwu Alaeto" /> : <span className={s.empty} aria-hidden="true"><Aperture /></span>}
      </div>
    </div>
  );
}
