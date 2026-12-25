"use client";

import { useEffect, useRef, useState, type FormEvent, type PointerEvent } from "react";
import * as flags from "country-flag-icons/string/3x2";
import { getCountryCallingCode, type CountryCode } from "libphonenumber-js/max";
import Aperture, { BLADES, bladeStyle } from "./Aperture";
import FieldError from "./FieldError";
import Picker from "./Picker";
import { validate, type Errors } from "./validate";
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

function Result({ ok = false }: { ok?: boolean }) {
  return (
    <svg className={styles.res} viewBox="0 0 512 512" aria-hidden="true">
      {BLADES.map(([points, fill], i) => (
        <g key={points} style={bladeStyle(i)}><polygon points={points} fill={ok ? fill : "#f0594e"} opacity={ok ? 1 : 0.5 + i * 0.08} /></g>
      ))}
      <circle cx="256" cy="256" r="112" fill="#fff" />
      <path className={styles.tick} d={ok ? "M205 260l36 36 70-76" : "M256 205v64m0 38v1"} />
    </svg>
  );
}

function Flag({ code }: { code: CountryCode }) {
  const svg = (flags as Record<string, string>)[code] ?? "";
  // Trusted markup from the country-flag-icons package.
  return <i className={styles.flag} aria-hidden="true" dangerouslySetInnerHTML={{ __html: svg.replace("<svg ", '<svg preserveAspectRatio="xMidYMid slice" ') }} />;
}
const countryOptions = countries.map((c) => ({ id: c.code, label: c.name, hint: c.dial, icon: <Flag code={c.code} /> }));

export default function ContactSheet({ preview, onClose, onDone }: { preview: boolean; onClose: () => void; onDone: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const message = useRef<HTMLTextAreaElement>(null);
  const dragStart = useRef<number | null>(null);
  const [fields, setFields] = useState({ name: "", email: "", other: "", message: "" });
  const [phone, setPhone] = useState(() => ({ country: "NG" as CountryCode, value: "" }));
  const [reason, setReason] = useState("");
  const [picker, setPicker] = useState<"country" | "reason" | null>(null);
  const [status, setStatus] = useState<"edit" | "busy" | "send" | "ok" | "no">("edit");
  const timers = useRef<number[]>([]);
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
  }, [fields.message, status]);

  useEffect(() => () => timers.current.forEach(window.clearTimeout), []);

  const set = (key: keyof typeof fields) => (e: { target: { value: string } }) => setFields((f) => ({ ...f, [key]: e.target.value }));
  const [tried, setTried] = useState(false);
  const found = validate(fields, !phone.value || isCompletePhone(phone.value, phone.country), reason === "other");
  const errors: Errors = tried ? found : {};
  const close = () => dialog.current?.close();

  // No backend is connected, so nothing leaves the browser. The outcome is "not sent",
  // except on previews opened with ?demo=success, which show the success design.
  const send = () => {
    const success = preview && new URLSearchParams(window.location.search).get("demo") === "success";
    setStatus("busy");
    timers.current = [
      window.setTimeout(() => setStatus("send"), 700),
      window.setTimeout(() => {
        setStatus(success ? "ok" : "no");
        if (!success) return;
        setFields({ name: "", email: "", other: "", message: "" });
        setPhone({ country: "NG", value: "" });
        setReason("");
        setTried(false);
      }, 3200),
    ];
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (status !== "edit") return;
    setTried(true);
    const first = Object.keys(found)[0];
    if (!first) return send();
    const field = { name: "name", email: "email", phone: "tel", other: "topic-detail", message: "message" }[first];
    dialog.current?.querySelector<HTMLElement>(`[name="${field}"]`)?.focus();
  };
  const full = status === "send" || status === "ok" || status === "no";
  const drag = (e: PointerEvent<HTMLDivElement>) => {
    if (dragStart.current !== null && dialog.current) dialog.current.style.translate = `0 ${Math.max(0, e.clientY - dragStart.current)}px`;
  };
  const drop = (e: PointerEvent<HTMLDivElement>) => {
    if (dragStart.current !== null && e.clientY - dragStart.current > 90) close();
    dragStart.current = null;
    if (dialog.current) dialog.current.style.translate = "";
  };

  return (
    <dialog ref={dialog} className={styles.sheet} data-s={full ? status : undefined} onCancel={(e) => { if (status === "send") e.preventDefault(); }} aria-label="Contact form" onClose={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={styles.grab} />
      <div className={`${styles.top} ${scrolled ? styles.up : ""}`} onPointerMove={drag} onPointerUp={drop} onPointerDown={(e) => {
        if ((e.target as HTMLElement).tagName === "BUTTON") return;
        dragStart.current = e.clientY;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}>
        <h2>Contact form</h2>
        <button type="button" className={styles.close} onClick={close}>Close</button>
      </div>
      <div className={styles.body} onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 4)}>
        {status === "send" ? (
          <section className={`${styles.done} ${styles["s-send"]}`} role="status">
            <span className={`${styles.ap} ${styles.big}`}><Aperture /></span>
            <h2>Sending your message…</h2>
          </section>
        ) : status === "ok" ? (
          <section className={`${styles.done} ${styles["s-ok"]}`} role="status">
            <Result ok />
            <h2>Message received.</h2>
            <p>Thank you for writing. I’ll get back to you by email.</p>
            <button type="button" className={styles.go} autoFocus onClick={onDone}>Back to the page</button>
          </section>
        ) : status === "no" ? (
          <section className={`${styles.done} ${styles["s-no"]}`} role="alert">
            <Result />
            <h2>That didn’t send.</h2>
            <p>Messaging isn’t connected yet, so nothing was sent. Your message is still here.</p>
            <button type="button" className={styles.go} autoFocus onClick={send}>Try again</button>
            <button type="button" className={`${styles.go} ${styles.alt}`} onClick={() => setStatus("edit")}>Edit message</button>
          </section>
        ) : (
          <form onSubmit={submit} noValidate>
            <label>Your name<input id="contact-name" name="name" type="text" required autoComplete="name" autoCapitalize="words" placeholder="Ada Okafor" value={fields.name} onChange={set("name")} aria-invalid={!!errors.name} /><FieldError text={errors.name} /></label>
            <label>Email<input id="contact-email" name="email" type="email" inputMode="email" required autoComplete="email" autoCapitalize="none" spellCheck={false} placeholder="ada@example.com" value={fields.email} onChange={set("email")} aria-invalid={!!errors.email} /><FieldError text={errors.email} /></label>
            <div className={styles.f}>
              <span>Phone number (optional)</span>
              <div className={styles.tel}>
                <button type="button" className={`${styles.pick} ${styles.cc}`} aria-haspopup="dialog" aria-label={`Country: ${countries.find((c) => c.code === phone.country)?.name}`} onClick={() => setPicker("country")}>
                  <b><Flag code={phone.country} /></b>
                </button>
                <div className={styles.num}>
                  <em>+{getCountryCallingCode(phone.country)}</em>
                  <input id="contact-phone" name="tel" type="tel" inputMode="tel" aria-invalid={!!errors.phone} autoComplete="tel" aria-label="Phone number" placeholder={placeholderFor(phone.country)} value={phone.value} onChange={(e) => setPhone(readPhone(e.target.value, phone.country))} />
                </div>
              </div>
            </div>
            <FieldError text={errors.phone} />
            <div className={styles.f}>
              <span>What brings you here?</span>
              <button type="button" className={`${styles.pick} ${styles.why} ${reason ? styles.set : ""}`} aria-haspopup="dialog" onClick={() => setPicker("reason")}>
                <b>{reasons.find((r) => r.id === reason)?.label ?? "Choose what fits best"}</b>
              </button>
            </div>
            <div className={`${styles.other} ${reason === "other" ? styles.on : ""}`}>
              <div><label>What’s on your mind?<input name="topic-detail" autoComplete="off" placeholder="A few words is enough" value={fields.other} onChange={set("other")} aria-invalid={!!errors.other} /><FieldError text={errors.other} /></label></div>
            </div>
            <label>Your message
              <span className={styles.msg}>
                <textarea ref={message} name="message" autoComplete="off" rows={3} required maxLength={LIMIT} placeholder="Tell me what you have in mind…" value={fields.message} onChange={set("message")} aria-invalid={!!errors.message} />
                <em className={styles.count}>{fields.message.length} / {LIMIT}</em>
              </span>
              <FieldError text={errors.message} />
            </label>
            <button className={styles.go} disabled={status === "busy"} aria-busy={status === "busy" || undefined}>
              {status === "busy" ? (<><span className={styles.ap}><Aperture /></span>Sending…</>) : "Send message"}
            </button>
            <small>I’ll reply by email within two days.</small>
          </form>
        )}
      </div>
      {picker === "country" && (
        <Picker title="Choose your country" searchable pinned="NG" options={countryOptions} selected={phone.country} onPick={(id) => setPhone({ country: id as CountryCode, value: "" })} onClose={() => setPicker(null)} />
      )}
      {picker === "reason" && <Picker title="What brings you here?" options={reasons} selected={reason} onPick={setReason} onClose={() => setPicker(null)} />}
    </dialog>
  );
}
