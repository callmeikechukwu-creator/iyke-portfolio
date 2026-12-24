import type { Ref } from "react";
import Portrait from "./Portrait";
import s from "./Welcome.module.css";

const links = [
  { label: "GitHub", href: "https://github.com/thecreativeiyke" },
  { label: "X", href: "https://x.com/AlaetoIkechukwu" },
];

export default function Welcome({ button, onContact }: { button: Ref<HTMLButtonElement>; onContact: () => void }) {
  return (
    <main className={s.page}>
      <Portrait />
      <p className={s.hello}>Hi, I’m Iyke.</p>
      <h1>A new chapter is taking shape.</h1>
      <p>I design and build websites and apps. This space is being rebuilt into a more considered home for my work, writing and projects.</p>
      <button ref={button} type="button" className={s.cta} onClick={onContact}>Get in touch</button>
      <nav aria-label="Find me elsewhere">
        {links.map((l) => <a key={l.label} href={l.href} target="_blank" rel="noreferrer">{l.label}</a>)}
      </nav>
    </main>
  );
}
