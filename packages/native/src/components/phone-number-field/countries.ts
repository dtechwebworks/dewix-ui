export interface Country {
  /** ISO 3166-1 alpha-2. */
  code: string;
  name: string;
  dialCode: string;
  /** National number digit counts. Only the length is validated. */
  minLength: number;
  maxLength: number;
}

const c = (
  code: string,
  name: string,
  dialCode: string,
  minLength: number,
  maxLength = minLength
): Country => ({ code, name, dialCode, minLength, maxLength });

/** A starter list. Pass your own `countries` for full coverage. */
export const defaultCountries: Country[] = [
  c("IN", "India", "91", 10),
  c("US", "United States", "1", 10),
  c("CA", "Canada", "1", 10),
  c("GB", "United Kingdom", "44", 10),
  c("AE", "United Arab Emirates", "971", 9),
  c("SA", "Saudi Arabia", "966", 9),
  c("SG", "Singapore", "65", 8),
  c("MY", "Malaysia", "60", 9, 10),
  c("AU", "Australia", "61", 9),
  c("NZ", "New Zealand", "64", 8, 10),
  c("DE", "Germany", "49", 10, 11),
  c("FR", "France", "33", 9),
  c("IT", "Italy", "39", 9, 10),
  c("ES", "Spain", "34", 9),
  c("NL", "Netherlands", "31", 9),
  c("BR", "Brazil", "55", 10, 11),
  c("MX", "Mexico", "52", 10),
  c("ZA", "South Africa", "27", 9),
  c("NG", "Nigeria", "234", 10),
  c("JP", "Japan", "81", 10),
  c("CN", "China", "86", 11),
  c("KR", "South Korea", "82", 9, 10),
  c("ID", "Indonesia", "62", 9, 12),
  c("PH", "Philippines", "63", 10),
  c("PK", "Pakistan", "92", 10),
  c("BD", "Bangladesh", "880", 10),
  c("LK", "Sri Lanka", "94", 9),
  c("NP", "Nepal", "977", 10),
];

export const flagEmoji = (code: string) =>
  code
    .toUpperCase()
    .replace(/[A-Z]/g, (ch) => String.fromCodePoint(127397 + ch.charCodeAt(0)));
