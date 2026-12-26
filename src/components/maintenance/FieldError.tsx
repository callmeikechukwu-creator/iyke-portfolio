import s from "./FieldError.module.css";

export default function FieldError({ text }: { text?: string }) {
  return text ? <span className={s.error} role="alert">{text}</span> : null;
}
