import { siteConfig } from "@/config/site";

type Tokens = Record<string, string | undefined>;

/** Replaces {token} placeholders in a message template. Unknown tokens are left empty. */
export function fillTemplate(template: string, tokens: Tokens = {}): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => tokens[key] ?? "");
}

/** Digits only. A 10 digit Indian number gets the 91 prefix. */
export function normaliseNumber(input: string): string {
  const digits = input.replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 11 && digits.startsWith("0")) return `91${digits.slice(1)}`;
  return digits;
}

type LinkArgs = { number?: string; message: string };

/** https://wa.me/<number>?text=<message> */
export function buildWhatsAppLink({ number = siteConfig.whatsappNumber, message }: LinkArgs): string {
  return `https://wa.me/${normaliseNumber(number)}?text=${encodeURIComponent(message)}`;
}

/** Shortcut: fill a template and build the link in one call. */
export function whatsAppFor(template: string, tokens: Tokens = {}, number?: string): string {
  return buildWhatsAppLink({ number, message: fillTemplate(template, tokens) });
}

export function absoluteUrl(path = "/"): string {
  return `${siteConfig.url}${path.startsWith("/") ? path : `/${path}`}`;
}
