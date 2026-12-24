"use client";

import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./MaintenanceExperience.module.css";

export type Option = { id: string; label: string; hint: string; icon?: ReactNode };
type Props = { title: string; options: Option[]; selected: string; searchable?: boolean; pinned?: string; onPick: (id: string) => void; onClose: () => void };

export default function Picker({ title, options, selected, searchable, pinned, onPick, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);
  const term = query.trim().toLowerCase();
  const starts = (o: Option) => Number(o.label.toLowerCase().startsWith(term));
  const hits = options.filter((o) => `${o.label} ${o.hint}`.toLowerCase().includes(term)).sort((a, b) => starts(b) - starts(a));
  const first = term ? undefined : options.find((o) => o.id === pinned);
  const list = first ? [first, ...hits.filter((o) => o.id !== pinned)] : hits;
  const close = () => dialog.current?.close();

  return (
    <dialog ref={dialog} className={`${styles.picker} ${searchable ? styles.tall : ""}`} aria-label={title} onClose={(e) => { e.stopPropagation(); onClose(); }} onCancel={(e) => e.stopPropagation()}>
      <div className={`${styles.top} ${scrolled ? styles.up : ""}`}>
        <h2>{searchable ? "Where are you?" : title}{searchable && <small>Pick your country code</small>}</h2>
        <button type="button" className={styles.shut} aria-label="Close" onClick={close}>
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg>
        </button>
      </div>
      <div className={styles.body} onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 4)}>
        {searchable && (
          <div className={styles.find}>
            <div className={styles.field}>
            <input name="country-search" autoComplete="off" className={styles.search} type="text" inputMode="search" autoFocus value={query} placeholder="Search countries" aria-label="Search countries" onChange={(e) => setQuery(e.target.value)} />
            {query && (
              <button type="button" className={styles.x} aria-label="Clear search" onClick={() => setQuery("")}>
                <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 5l6 6M11 5l-6 6" /></svg>
              </button>
            )}
            </div>
          </div>
        )}
        {hits.length === 0 && (
          <div className={styles.empty} role="status">
            <b>No match for “{query}”</b>
            <p>Check the spelling, or search by dialling code.</p>
            <button type="button" className={styles.soc} onClick={() => setQuery("")}>Clear search</button>
          </div>
        )}
        <div className={styles.opts} role="radiogroup" aria-label={title}>
          {list.map((o) => (
            <Fragment key={o.id}>
            <button type="button" className={styles.opt} aria-checked={o.id === selected} role="radio" onClick={() => { onPick(o.id); close(); }}>
              {o.icon}
              <span>{o.label}<small>{o.hint}</small></span>
            </button>
            {o === first && <hr className={styles.divider} />}
            </Fragment>
          ))}
        </div>
      </div>
    </dialog>
  );
}
