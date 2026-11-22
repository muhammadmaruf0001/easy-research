import { parsePhoneNumberFromString, getCountries, getCountryCallingCode, type CountryCode } from 'libphonenumber-js';

export type PhoneResult =
  | { ok: true; e164: string; country: CountryCode; display: string }
  | { ok: false; error: string };

/**
 * Validate and normalize an international phone number to E.164.
 * `country` is the ISO country the applicant selected; it is used to interpret numbers
 * typed without a leading "+". Numbers typed with "+" are parsed on their own.
 */
export function normalizePhone(raw: string, country: string): PhoneResult {
  const input = (raw || '').trim();
  if (!input) return { ok: false, error: 'Enter a phone number.' };
  const defaultCountry = (country || '').toUpperCase() as CountryCode;
  const parsed = parsePhoneNumberFromString(input, defaultCountry || undefined);
  if (!parsed || !parsed.isValid()) {
    return { ok: false, error: 'Enter a valid phone number with its international calling code, for example +880 1XXX-XXXXXX.' };
  }
  return { ok: true, e164: parsed.number, country: parsed.country ?? defaultCountry, display: parsed.formatInternational() };
}

/** Country list for select inputs: ISO code, English name and calling code. */
export function countryOptions(): { code: CountryCode; name: string; dial: string }[] {
  const names = new Intl.DisplayNames(['en'], { type: 'region' });
  return getCountries()
    .map((code) => ({ code, name: names.of(code) ?? code, dial: `+${getCountryCallingCode(code)}` }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

/** WhatsApp deep link for a normalized E.164 number (digits only, no plus sign). */
export function whatsappLink(e164: string): string {
  return `https://wa.me/${e164.replace(/\D/g, '')}`;
}

export function telLink(e164: string): string {
  return `tel:${e164}`;
}
