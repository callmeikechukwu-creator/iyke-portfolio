"use client";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import { AsYouType, getCountryCallingCode, getCountries, getExampleNumber, isValidPhoneNumber, parsePhoneNumberFromString, type CountryCode } from "libphonenumber-js/max";
import examples from "libphonenumber-js/examples.mobile.json";
import styles from "./MaintenanceExperience.module.css";

type Country = { code: CountryCode; name: string; dial: string; flag: string };
type FormStatus = "editing" | "unavailable";
const reasons = ["I have a project", "I’m hiring", "About your work", "Just saying hello", "Something else"];
const flagFor = (code: string) => String.fromCodePoint(...code.toUpperCase().split("").map((char) => 127397 + char.charCodeAt(0)));
const regionNames = new Intl.DisplayNames(["en"], { type: "region" });
const countries: Country[] = getCountries().map((code) => ({ code, name: regionNames.of(code) || code, dial: "+" + getCountryCallingCode(code), flag: flagFor(code) })).sort((a,b)=>a.name.localeCompare(b.name,"en"));

function browserCountry(): CountryCode {
  try {
    const region = new Intl.Locale(navigator.language).region;
    const candidate = Intl.DateTimeFormat().resolvedOptions().timeZone === "Africa/Lagos" ? "NG" : region;
    if (candidate && countries.some((country) => country.code === candidate)) return candidate as CountryCode;
  } catch { /* The full selector remains available if locale detection fails. */ }
  return "US";
}
function Aperture({large=false}:{large?:boolean}) {
  return <span className={large?styles.aperture:styles.apertureSmall}><svg viewBox="0 0 512 512" aria-hidden="true" focusable="false"><polygon points="332.60,256.00 474.59,310.50 398.13,421.99 320.47,336.84" fill="#468ce1"/><polygon points="303.76,315.88 349.68,460.88 214.84,470.61 232.99,356.81" fill="#5797e4"/><polygon points="238.96,330.67 154.23,456.98 62.55,357.63 162.84,300.87" fill="#68a2e8"/><polygon points="186.99,289.23 35.41,301.74 55.93,168.12 162.84,211.13" fill="#79aeeb"/><polygon points="186.99,222.77 82.71,112.06 199.97,44.78 232.99,155.19" fill="#8ab9ef"/><polygon points="238.96,181.33 260.49,30.76 386.20,80.50 320.47,175.16" fill="#9bc5f2"/><polygon points="303.76,196.12 434.90,119.08 474.39,248.37 359.40,256.00" fill="#acd0f6"/><circle cx="256" cy="256" r="47.49" fill="#e6f0fc"/></svg></span>;
}

export default function MaintenanceExperience() {
  const [introDone,setIntroDone]=useState(false),[open,setOpen]=useState(false);
  const [status,setStatus]=useState<FormStatus>("editing");
  const [name,setName]=useState(""),[email,setEmail]=useState(""),[phone,setPhone]=useState("");
  const [countryCode,setCountryCode]=useState<CountryCode>("US");
  const [countryOpen,setCountryOpen]=useState(false),[countrySearch,setCountrySearch]=useState("");
  const [reason,setReason]=useState(""),[reasonOpen,setReasonOpen]=useState(false),[other,setOther]=useState(""),[message,setMessage]=useState("");
  const closeRef=useRef<HTMLButtonElement>(null),messageRef=useRef<HTMLTextAreaElement>(null),triggerRef=useRef<HTMLButtonElement>(null),touchStartY=useRef<number|null>(null);
  useEffect(()=>{const timer=window.setTimeout(()=>setIntroDone(true),4600);setCountryCode(browserCountry());return()=>window.clearTimeout(timer)},[]);
  useEffect(()=>{
    if(!open)return;
    const old=document.body.style.overflow;document.body.style.overflow="hidden";closeRef.current?.focus();
    const key=(event:KeyboardEvent)=>{if(event.key==="Escape"){setOpen(false);setCountryOpen(false);setReasonOpen(false);return;}if(event.key==="Tab"){const panel=document.querySelector<HTMLElement>('[aria-labelledby="contact-title"]');const items=panel?.querySelectorAll<HTMLElement>('button:not([disabled]),input:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])');if(!items?.length)return;const first=items[0],last=items[items.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}}};
    window.addEventListener("keydown",key);
    return()=>{document.body.style.overflow=old;window.removeEventListener("keydown",key);if(open)window.requestAnimationFrame(()=>triggerRef.current?.focus())};
  },[open]);
  useEffect(()=>{const field=messageRef.current;if(field){field.style.height="auto";field.style.height=Math.min(field.scrollHeight,200)+"px";}},[message,open]);
  const selected=countries.find(c=>c.code===countryCode)??countries[0];
  const exampleNumber=getExampleNumber(countryCode,examples);
  const phonePlaceholder=exampleNumber?.formatInternational().replace(/^\\+\\d+\\s*/,"")??"Phone number";
  const filtered=useMemo(()=>{const q=countrySearch.trim().toLocaleLowerCase();return q?countries.filter(c=>(c.name+" "+c.code+" "+c.dial).toLocaleLowerCase().includes(q)):countries},[countrySearch]);
  const phoneValid=useMemo(()=>{if(!phone.trim())return false;const parsed=parsePhoneNumberFromString(phone,countryCode);return !!parsed&&parsed.isValid()&&isValidPhoneNumber(phone,countryCode)},[phone,countryCode]);
  const valid=name.trim().length>1&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())&&phoneValid&&!!reason&&(reason!=="Something else"||other.trim().length>1)&&message.trim().length>0;
  const reset=useCallback(()=>{setStatus("editing");setName("");setEmail("");setPhone("");setReason("");setOther("");setMessage("");setCountryOpen(false);setReasonOpen(false)},[]);
  function updatePhone(value:string){
    const trimmed=value.trimStart();
    if(trimmed.startsWith("+")){
      const parsed=parsePhoneNumberFromString(trimmed);
      if(parsed?.country&&countries.some(c=>c.code===parsed.country)){
        setCountryCode(parsed.country);
        setPhone(new AsYouType(parsed.country).input(parsed.nationalNumber));
        return;
      }
      setPhone(trimmed);
      return;
    }
    const formatted=new AsYouType(countryCode).input(value);
    const sample=getExampleNumber(countryCode,examples);
    const sampleNational=sample?.formatNational().replace(/\D/g,"")??"";
    const sampleNumber=sample?.nationalNumber??"";
    const prefix=sampleNational.endsWith(sampleNumber)?sampleNational.slice(0,sampleNational.length-sampleNumber.length):"";
    const digits=formatted.replace(/\D/g,"");
    const withoutPrefix=prefix&&digits.startsWith(prefix)?digits.slice(prefix.length):digits;
    setPhone(new AsYouType(countryCode).input(withoutPrefix));
  }
  function chooseCountry(country:Country){setCountryCode(country.code);setPhone("");setCountryOpen(false);setCountrySearch("")}
  function submit(event:FormEvent<HTMLFormElement>){event.preventDefault();if(valid)setStatus("unavailable")}
  return <>
    <div className={styles.intro} data-complete={introDone}><div className={styles.introContent}><div className={styles.introMark} aria-hidden="true"><svg viewBox="0 0 512 512" aria-hidden="true" focusable="false"><polygon points="332.60,256.00 474.59,310.50 398.13,421.99 320.47,336.84" fill="#468ce1"/><polygon points="303.76,315.88 349.68,460.88 214.84,470.61 232.99,356.81" fill="#5797e4"/><polygon points="238.96,330.67 154.23,456.98 62.55,357.63 162.84,300.87" fill="#68a2e8"/><polygon points="186.99,289.23 35.41,301.74 55.93,168.12 162.84,211.13" fill="#79aeeb"/><polygon points="186.99,222.77 82.71,112.06 199.97,44.78 232.99,155.19" fill="#8ab9ef"/><polygon points="238.96,181.33 260.49,30.76 386.20,80.50 320.47,175.16" fill="#9bc5f2"/><polygon points="303.76,196.12 434.90,119.08 474.39,248.37 359.40,256.00" fill="#acd0f6"/><circle cx="256" cy="256" r="47.49" fill="#e6f0fc"/></svg></div><p>Welcome. I’m glad you’re here.</p></div></div>
    <div className={styles.page} data-ready={introDone}>
      <header className={styles.header}><a className={styles.brand} href="/" aria-label="Ikechukwu Alaeto"><Aperture/><span>Ikechukwu Alaeto</span></a></header>
      <section className={styles.content} aria-labelledby="maintenance-title">
        <div className={styles.artwork}><Image src="https://i.ibb.co/TBQ3zPPM/e764e1ea87ee4a1a70dd01681ce23a71.jpg" alt="A browser window, warning symbol, wrench and gears representing work in progress." width={584} height={396} priority unoptimized /></div>
        <div className={styles.copy}><h1 id="maintenance-title">A new chapter is taking shape.</h1><p>This space is being rebuilt into a more considered home for my work, writing and projects. The next version is underway.</p><button ref={triggerRef} className={styles.contactButton} aria-haspopup="dialog" aria-expanded={open} onClick={()=>{reset();setOpen(true)}}>Get in touch <span>↗</span></button></div>
      </section>
    </div>
    {open&&<div className={styles.overlay} role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setOpen(false)}}>
      <section className={styles.sheet} role="dialog" aria-modal="true" aria-labelledby="contact-title">
        <div className={styles.sheetHeader} onTouchStart={e=>{touchStartY.current=e.touches[0]?.clientY??null}} onTouchEnd={e=>{const start=touchStartY.current;touchStartY.current=null;if(start!==null&&e.changedTouches[0]&&e.changedTouches[0].clientY-start>110)setOpen(false)}}><div><p className={styles.sheetEyebrow}>A NOTE, A QUESTION, AN IDEA</p><h2 id="contact-title">Get in touch.</h2></div><button ref={closeRef} className={styles.closeButton} onClick={()=>setOpen(false)}>Close</button></div>
        {status==="unavailable"?<div className={styles.fullState} role="status" aria-live="polite"><Aperture large/><h3>The contact form isn’t connected yet.</h3><p>Your message has not been sent or stored. The contact service will be connected in the backend phase.</p><div className={styles.stateActions}><button className={styles.primaryButton} onClick={()=>setStatus("editing")}>Return to your message</button><button className={styles.secondaryButton} onClick={()=>setOpen(false)}>Close</button></div></div>:
        <form className={styles.form} onSubmit={submit} noValidate>
          <div className={styles.formGrid}>
            <label className={styles.field}><span>Your name</span><input value={name} onChange={e=>setName(e.target.value)} autoComplete="name" placeholder="How should I address you?" required maxLength={100}/></label>
            <label className={styles.field}><span>Email address</span><input type="email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com" required maxLength={254}/></label>
          </div>
          <div className={styles.field}><span id="phone-label">Phone number</span><div className={styles.phoneRow}>
            <div className={styles.countryWrap}>
              <button type="button" className={styles.countryButton} onClick={()=>{setCountryOpen(v=>!v);setCountrySearch("")}} aria-expanded={countryOpen} aria-haspopup="listbox" aria-label={"Country code: "+selected.name+" "+selected.dial}><span aria-hidden="true">{selected.flag}</span><span>{selected.dial}</span><span aria-hidden="true">⌄</span></button>
              {countryOpen&&<div className={styles.countryMenu}><input autoFocus value={countrySearch} onChange={e=>setCountrySearch(e.target.value)} placeholder="Search countries or calling codes" aria-label="Search countries or calling codes"/><div className={styles.countryOptions} role="listbox" aria-label="Countries">{filtered.length?filtered.map(c=><button type="button" role="option" aria-selected={c.code===countryCode} key={c.code} onClick={()=>chooseCountry(c)}><span aria-hidden="true">{c.flag}</span><span>{c.name}</span><small>{c.dial}</small></button>):<p>No countries found.</p>}</div></div>}
            </div>
            <input className={styles.phoneInput} type="tel" inputMode="tel" autoComplete="tel" value={phone} onChange={e=>updatePhone(e.target.value)} placeholder={phonePlaceholder} aria-labelledby="phone-label" aria-invalid={!!phone&&!phoneValid} required/>
          </div>{!!phone&&<small className={styles.phoneFeedback} aria-live="polite">{phoneValid?"Valid phone number":"Enter a valid number for the selected country."}</small>}</div>
          <div className={styles.field}><span>What brings you here?</span><div className={styles.reasonWrap}><button type="button" className={styles.reasonButton} onClick={()=>setReasonOpen(v=>!v)} aria-expanded={reasonOpen}><span className={reason?styles.selectedReason:styles.placeholder}>{reason||"Choose what fits best"}</span><span aria-hidden="true">⌄</span></button>{reasonOpen&&<div className={styles.reasonMenu}>{reasons.map(r=><button type="button" key={r} onClick={()=>{setReason(r);setReasonOpen(false)}}>{r}<span>{reason===r?"✓":""}</span></button>)}</div>}</div></div>
          {reason==="Something else"&&<label className={styles.field}><span>Tell me a little more</span><input value={other} onChange={e=>setOther(e.target.value)} placeholder="A few words are enough" required maxLength={160}/></label>}
          <label className={styles.field}><span>Your message</span><textarea ref={messageRef} value={message} onChange={e=>setMessage(e.target.value.slice(0,5000))} placeholder="Write your message here…" rows={4} maxLength={5000} required/><small className={styles.counter}>{message.length.toLocaleString()} / 5,000</small></label>
          <div className={styles.formFooter}><p>This form is not connected yet. Messages are not transmitted or stored.</p><button className={styles.primaryButton} type="submit" disabled={!valid}>Send message <span>↗</span></button></div>
        </form>}
      </section>
    </div>}
  </>;
}
