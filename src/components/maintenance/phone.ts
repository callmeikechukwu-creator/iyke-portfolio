import { AsYouType, Metadata, getCountries, getCountryCallingCode, getExampleNumber, parsePhoneNumberFromString, validatePhoneNumberLength, type CountryCode } from "libphonenumber-js/max";
import examples from "libphonenumber-js/examples.mobile.json";

export type Country = { code: CountryCode; name: string; dial: string };
const names = new Intl.DisplayNames(["en"], { type: "region" });
export const countries: Country[] = getCountries()
  .map((code) => ({ code, name: names.of(code) ?? code, dial: `+${getCountryCallingCode(code)}` }))
  .sort((a, b) => a.name.localeCompare(b.name, "en"));

const MAIN: Record<string, CountryCode> = { "1": "US", "7": "RU", "44": "GB" };
const exampleOf = (country: CountryCode) => getExampleNumber(country, examples)?.nationalNumber ?? "";

/** Longest national number the country's rules allow for what is being typed. */
function maxLength(country: CountryCode, digits: string) {
  const metadata = new Metadata();
  metadata.selectNumberingPlan(country);
  const plan = metadata.numberingPlan as unknown as { possibleLengths(): number[]; type(name: string): { possibleLengths(): number[] } | undefined };
  const mobile = plan.type("MOBILE")?.possibleLengths() ?? [];
  const fixed = plan.type("FIXED_LINE")?.possibleLengths() ?? [];
  const both = [...mobile, ...fixed];
  const looksMobile = digits[0] === exampleOf(country)[0] && mobile.length > 0;
  return Math.max(...(looksMobile ? mobile : both.length ? both : plan.possibleLengths()));
}

function grouped(country: CountryCode, digits: string) {
  if (!digits) return "";
  const dial = `+${getCountryCallingCode(country)}`;
  return new AsYouType().input(dial + digits).slice(dial.length).trim();
}

/** Formats raw input. A leading + or 00 selects the country from the prefix. */
export function readPhone(raw: string, current: CountryCode): { country: CountryCode; value: string } {
  let country = current;
  let digits = raw.replace(/\D/g, "");
  const trimmed = raw.trim();
  if (trimmed === "0" || trimmed === "00") return { country, value: trimmed };
  if (trimmed.startsWith("+") || trimmed.startsWith("00")) {
    if (!trimmed.startsWith("+")) digits = digits.slice(2);
    const typed = new AsYouType();
    typed.input(`+${digits}`);
    const code = typed.getCallingCode();
    if (!code) return { country, value: `+${digits}` };
    country =
      typed.getCountry() ??
      (getCountryCallingCode(current) === code ? current : (MAIN[code] ?? countries.find((c) => c.dial === `+${code}`)?.code ?? current));
    digits = digits.slice(code.length);
  }
  if (!exampleOf(country).startsWith("0")) digits = digits.replace(/^0+/, "");
  const max = maxLength(country, digits);
  while (digits.length > max) digits = digits.slice(0, -1);
  while (digits && validatePhoneNumberLength(`+${getCountryCallingCode(country)}${digits}`) === "TOO_LONG") digits = digits.slice(0, -1);
  // Countries that share a calling code are told apart once the number identifies one.
  const parsed = parsePhoneNumberFromString(`+${getCountryCallingCode(country)}${digits}`);
  if (parsed?.isValid() && parsed.country) country = parsed.country;
  return { country, value: grouped(country, digits) };
}

export function placeholderFor(country: CountryCode) {
  return grouped(country, exampleOf(country)) || "Phone number";
}

export function isCompletePhone(value: string, country: CountryCode) {
  return parsePhoneNumberFromString(`+${getCountryCallingCode(country)}${value.replace(/\D/g, "")}`)?.isValid() ?? false;
}
