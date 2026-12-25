export type Errors = Partial<Record<"name" | "email" | "phone" | "other" | "message", string>>;

type Values = { name: string; email: string; other: string; message: string };

export function validate(v: Values, phoneOk: boolean, needsOther: boolean): Errors {
  const e: Errors = {};
  if (!v.name.trim()) e.name = "Please tell me your name.";
  if (!v.email.trim()) e.email = "Add your email so I can reply.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) e.email = "That email looks incomplete.";
  if (!phoneOk) e.phone = "Finish the number, or leave it empty.";
  if (needsOther && !v.other.trim()) e.other = "A few words will do.";
  if (!v.message.trim()) e.message = "Write a short message first.";
  return e;
}
