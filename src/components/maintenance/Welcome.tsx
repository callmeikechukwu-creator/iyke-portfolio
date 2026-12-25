import type { CSSProperties } from "react";
import Portrait from "./Portrait";
import s from "./Welcome.module.css";

const tape = "UNDER MAINTENANCE ✦ NEW CHAPTER LOADING ✦ ".repeat(8);
const words = ["Website", "Under", "Maintenance"];

export default function Welcome() {
  return (
    <main className={s.page}>
      <div className={s.hero}>
        <div className={`${s.tape} ${s.gold}`} aria-hidden="true"><div>{tape}</div></div>
        <div className={`${s.tape} ${s.ink}`} aria-hidden="true"><div>{tape}</div></div>
        <Portrait />
      </div>
      <h1 className={s.title} aria-label="Website under maintenance">
        {words.map((word, line) => (
          <span key={word} aria-hidden="true">
            {[...word].map((letter, i) => <i key={i} style={{ "--d": `${1.2 + line * 0.3 + i * 0.035}s` } as CSSProperties}>{letter}</i>)}
          </span>
        ))}
      </h1>
      <section className={s.card}>
        <b>A new chapter is taking shape.</b>
        <p>This space is being rebuilt into a more considered home for my work, writing and projects.</p>
        <p className={s.me}>I’m <strong>Ikechukwu</strong>. I design and build websites and apps.</p>
      </section>
    </main>
  );
}
