"use client";

import { useRef, useState } from "react";
import Aperture from "./Aperture";
import ContactSheet from "./ContactSheet";
import { options } from "./contactOptions";
import s from "./ContactHub.module.css";

const blades = ["#bfe4ff", "#8fd0ff", "#6fbcff", "#59a6ff", "#4a8dff", "#5a78f5", "#7f8cff", "#a9b8ff"];

export default function ContactHub({ preview }: { preview: boolean }) {
  const menu = useRef<HTMLDialogElement>(null);
  const [form, setForm] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const close = () => {
    setLeaving(true);
    window.setTimeout(() => { menu.current?.close(); setLeaving(false); }, 450);
  };
  return (
    <>
      <button type="button" className={s.fab} aria-label="Contact me" onClick={() => menu.current?.showModal()}><Aperture /></button>
      <dialog ref={menu} className={`${s.hub} ${leaving ? s.out : ""}`} aria-label="Contact me" onCancel={(e) => { if (e.target === e.currentTarget) { e.preventDefault(); close(); } }}>
        <svg className={s.big} viewBox="-50 -50 100 100" aria-hidden="true">
          {blades.map((fill, i) => <g key={i} transform={`rotate(${i * 45})`}><path d="M-8 -22L16 -48Q38 -40 46 -18L14 -8Z" fill={fill} style={{ animationDelay: `${0.25 + i * 0.07}s` }} /></g>)}
        </svg>
        <button type="button" className={s.shut} aria-label="Close" onClick={close}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
        <h2>How can<br />I help?</h2>
        {options.map((o) => {
          const inside = (
            <>
              <svg className={o.line ? s.line : ""} viewBox="0 0 24 24" aria-hidden="true"><path d={o.icon} /></svg>
              <span>{o.label}<small>{o.hint}</small></span>
              <svg className={`${s.go} ${s.line}`} viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
            </>
          );
          return o.href ? (
            <a key={o.id} className={`${s.row} ${s[o.id]}`} href={o.href} target="_blank" rel="noreferrer">{inside}</a>
          ) : (
            <button key={o.id} type="button" className={`${s.row} ${s[o.id]}`} onClick={() => setForm(true)}>{inside}</button>
          );
        })}
      </dialog>
      {form && <ContactSheet preview={preview} onClose={() => setForm(false)} onDone={() => { setForm(false); menu.current?.close(); }} />}
    </>
  );
}
