import type { Ref } from "react";
import Portrait from "./Portrait";
import Socials from "./Socials";
import s from "./Welcome.module.css";

type Props = { mark: Ref<HTMLSpanElement>; landed: boolean; button: Ref<HTMLButtonElement>; cta: string; onContact: () => void };

export default function Welcome({ mark, landed, button, cta, onContact }: Props) {
  return (
    <main className={s.page}>
      <Portrait mark={mark} landed={landed} />
      <p className={s.status}>Under maintenance</p>
      <h1>A new chapter is taking shape.</h1>
      <p>This space is being rebuilt into a more considered home for my work, writing and projects. The next version is underway.</p>
      <p className={s.me}>I’m <b>Ikechukwu</b>. I design and build websites and apps.</p>
      <button ref={button} type="button" className={cta} onClick={onContact}>Get in touch</button>
      <Socials />
    </main>
  );
}
