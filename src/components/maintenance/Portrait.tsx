import { useState, type Ref } from "react";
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

export default function Portrait({ mark, landed }: { mark: Ref<HTMLSpanElement>; landed: boolean }) {
  const [state, setState] = useState<"loading" | "ready" | "failed">(photo ? "loading" : "failed");
  // The photo can finish before React attaches its handlers.
  const check = (img: HTMLImageElement | null) => {
    if (img?.complete) setState(img.naturalWidth ? "ready" : "failed");
  };
  return (
    <div className={s.wrap}>
      <svg width="0" height="0" aria-hidden="true">
        <clipPath id="portrait-shape" clipPathUnits="objectBoundingBox"><path d={shape} /></clipPath>
      </svg>
      <svg className={s.orbit} viewBox="0 0 200 200" role="img" aria-label="Based in Ibadan, Nigeria">
        <path id="orbit" d="M100 9a91 91 0 1 1-.1 0" />
        <text><textPath href="#orbit" textLength="568">IBADAN, NIGERIA ✦ 7.38° N 3.95° E ✦ IBADAN, NIGERIA ✦</textPath></text>
      </svg>
      <div className={`${s.frame} ${state === "loading" ? s.loading : ""}`}>
        <span ref={mark} className={s.mark} aria-hidden="true">{landed && state === "failed" && <Aperture />}</span>
        {photo && state !== "failed" && (
          <img ref={check} className={state === "ready" ? s.ready : ""} src={photo} alt="Ikechukwu" onLoad={() => setState("ready")} onError={() => setState("failed")} />
        )}
      </div>
    </div>
  );
}
