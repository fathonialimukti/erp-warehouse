/**
 * Work-email validation shared by /contact and /demo.
 *
 * Not a security control: it keeps the sales queue qualified without adding
 * fields. Enquiries that may legitimately come from a personal address
 * (privacy requests, general questions) skip the domain check.
 */
const PERSONAL_EMAIL_DOMAINS = new Set([
  "gmail.com",
  "googlemail.com",
  "yahoo.com",
  "yahoo.co.id",
  "hotmail.com",
  "outlook.com",
  "live.com",
  "icloud.com",
  "aol.com",
  "proton.me",
  "protonmail.com",
  "mail.com",
  "gmx.com",
  "gmx.net",
  "yandex.com",
]);

export const isEmail = (value: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

export const isWorkEmail = (value: string) => {
  const domain = value.split("@")[1]?.toLowerCase() ?? "";
  return isEmail(value) && !PERSONAL_EMAIL_DOMAINS.has(domain);
};
