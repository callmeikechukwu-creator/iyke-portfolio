"use client";

import { useEffect, useRef, useState, type FormEvent, type PointerEvent } from "react";
import * as flags from "country-flag-icons/string/3x2";
import { getCountryCallingCode, type CountryCode } from "libphonenumber-js/max";
import { BLADES, bladeStyle } from "./Aperture";
import Picker from "./Picker";
import { countries, isCompletePhone, placeholderFor, readPhone } from "./phone";
import styles from "./MaintenanceExperience.module.css";

const reasons = [
  { id: "work", label: "I have a project", hint: "Let’s build or design something" },
  { id: "job", label: "I’m hiring", hint: "A role or contract" },
  { id: "talk", label: "About your work", hint: "Something you made or wrote" },
  { id: "hello", label: "Just saying hello", hint: "No agenda needed" },
  { id: "other", label: "Something else", hint: "Tell me in your own words" },
];
const LIMIT = 5000;

function Flag({ code }: { code: CountryCode }) {
  const svg = (flags as Record<string, string>)[code] ?? "";
  // Trusted markup from the country-flag-icons package.
  return <i className={styles.flag} aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg.replace("<svg ", '<svg preserveAspectRatio="xMidYMid slice" ') }} />;
}
const countryOptions = countries.map((c) => ({ id: c.code, label: c.name, hint: c.dial, icon: <Flag code={c.code} /> }));

function localCountry(): CountryCode {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const region = zone === "Africa/Lagos" ? "NG" : new Intl.Locale(navigator.language).region;
  return countries.find((c) => c.code === region)?.code ?? "NG";
}

export default function ContactSheet({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const message = useRef<HTMLTextAreaElement>(null);
  const dragStart = useRef<number | null>(null);
  const [fields, setFields] = useState({ name: "", email: "", other: "", message: "" });
  const [phone, setPhone] = useState(() => ({ country: localCountry(), value: "" }));
  const [reason, setReason] = useState("");
  const [picker, setPicker] = useState<"country" | "reason" | null>(null);
  const [unsent, setUnsent] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
    const viewport = window.visualViewport;
    // Keeps the sheet above the on-screen keyboard.
    const fit = () => {
      const el = dialog.current;
      if (!el || !viewport) return;
      const keyboard = Math.max(0, window.innerHeight - viewport.height);
      el.style.marginBottom = keyboard ? `${keyboard}px` : "";
      el.style.maxHeight = keyboard ? `${viewport.height - 8}px` : "";
    };
    viewport?.addEventListener("resize", fit);
    return () => viewport?.removeEventListener("resize", fit);
  }, []);

  useEffect(() => {
    const el = message.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, [fields.message]);

  const set = (key: keyof typeof fields) => (e: { target: { value: string } }) => setFields((f) => ({ ...f, [key]: e.target.value }));
  const ready =
    fields.name.trim() !== "" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email) && isCompletePhone(phone.value, phone.country) &&
    fields.message.trim() !== "" && (reason !== "other" || fields.other.trim() !== "");
  const close = () => dialog.current?.close();

  // No backend is connected yet, so nothing is sent or stored.
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (ready) setUnsent(true);
  };
  const drag = (e: PointerEvent<HTMLDivElement>) => {
    if (dragStart.current !== null && dialog.current) dialog.current.style.translate = `0 ${Math.max(0, e.clientY - dragStart.current)}px`;
  };
  const drop = (e: PointerEvent<HTMLDivElement>) => {
    if (dragStart.current !== null && e.clientY - dragStart.current > 90) close();
    dragStart.current = null;
    if (dialog.current) dialog.current.style.translate = "";
  };

  return (
    <dialog ref={dialog} className={styles.sheet} data-s={unsent ? "no" : undefined} aria-label="Get in touch" onClose={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={styles.grab} />
      <div className={`${styles.top} ${scrolled ? styles.up : ""}`} onPointerMove={drag} onPointerUp={drop} onPointerDown={(e) => {
        if ((e.target as HTMLElement).tagName === "BUTTON") return;
        dragStart.current = e.clientY;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}>
        <h2>Get in touch</h2>
        <button type="button" className={styles.close} onClick={close}>Close</button>
      </div>
      <div className={styles.body} onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 4)}>
        {unsent ? (
          <section className={`${styles.done} ${styles["s-no"]}`} role="alert">
            <svg className={`${styles.res} ${styles.no}`} viewBox="0 0 512 512" aria-hidden="true">
              {BLADES.map(([points], i) => (
                <g key={points} style={bladeStyle(i)}><polygon points={points} fill="#e3483d" opacity={0.45 + i * 0.09} /></g>
              ))}
              <circle cx="256" cy="256" r="112" fill="#0b1121" />
              <path className={styles.tick} d="M256 205v64m0 38v1" />
            </svg>
            <h2>Messaging isn’t connected yet.</h2>
            <p>Your message was not sent or saved. It stays here only while this window is open.</p>
            <button type="button" className={styles.go} autoFocus onClick={() => setUnsent(false)}>Go back</button>
          </section>
        ) : (
          <form onSubmit={submit}>
            <label>Your name<input required autoComplete="name" placeholder="Ada Okafor" value={fields.name} onChange={set("name")} /></label>
            <label>Email<input type="email" required autoComplete="email" placeholder="ada@example.com" value={fields.email} onChange={set("email")} /></label>
            <div className={styles.f}>
              <span>Phone number</span>
              <div className={styles.tel}>
                <button type="button" className={`${styles.pick} ${styles.cc}`} aria-haspopup="dialog" aria-label={`Country: ${countries.find((c) => c.code === phone.country)?.name}`} onClick={() => setPicker("country")}>
                  <b><Flag code={phone.country} /></b>
                </button>
                <div className={styles.num}>
                  <em>+{getCountryCallingCode(phone.country)}</em>
                  <input type="tel" required autoComplete="tel" aria-label="Phone number" placeholder={placeholderFor(phone.country)} value={phone.value} onChange={(e) => setPhone(readPhone(e.target.value, phone.country))} />
                </div>
              </div>
            </div>
            <div className={styles.f}>
              <span>What brings you here?</span>
              <button type="button" className={`${styles.pick} ${styles.why} ${reason ? styles.set : ""}`} aria-haspopup="dialog" onClick={() => setPicker("reason")}>
                <b>{reasons.find((r) => r.id === reason)?.label ?? "Choose what fits best"}</b>
              </button>
            </div>
            <div className={`${styles.other} ${reason === "other" ? styles.on : ""}`}>
              <div><label>What’s on your mind?<input placeholder="A few words is enough" value={fields.other} onChange={set("other")} /></label></div>
            </div>
            <label>Your message
              <span className={styles.msg}>
                <textarea ref={message} rows={3} required maxLength={LIMIT} placeholder="Tell me what you have in mind…" value={fields.message} onChange={set("message")} />
                <em className={styles.count}>{fields.message.length} / {LIMIT}</em>
              </span>
            </label>
            <button className={styles.go} disabled={!ready}>Send message</button>
            <small>I usually reply within two days.</small>
          </form>
        )}
      </div>
      {picker === "country" && (
        <Picker title="Choose your country" searchable options={countryOptions} selected={phone.country} onPick={(id) => setPhone({ country: id as CountryCode, value: "" })} onClose={() => setPicker(null)} />
      )}
      {picker === "reason" && <Picker title="What brings you here?" options={reasons} selected={reason} onPick={setReason} onClose={() => setPicker(null)} />}
    </dialog>
  );
}
