import Link from "next/link";
import type { ReactNode } from "react";
import { WhatsAppIcon } from "./Icons";
import Magnetic from "./Magnetic";

type Variant = "primary" | "dark" | "ghost" | "ghost-dark" | "light";

type CommonProps = {
  children: ReactNode;
  variant?: Variant;
  className?: string;
  magnetic?: boolean;
  block?: boolean;
};

function classes(variant: Variant, block?: boolean, extra?: string) {
  return ["btn", `btn--${variant}`, block ? "btn--block" : "", extra ?? ""].filter(Boolean).join(" ");
}

/** Internal link styled as a button. */
export function ButtonLink({ href, children, variant = "dark", className, magnetic, block }: CommonProps & { href: string }) {
  const el = (
    <Link href={href} className={classes(variant, block, className)}>
      <span>{children}</span>
    </Link>
  );
  return magnetic ? <Magnetic>{el}</Magnetic> : el;
}

/** External WhatsApp link. href must come from lib/whatsapp.ts */
export function WhatsAppButton({
  href,
  children,
  variant = "primary",
  className,
  magnetic,
  block,
  icon = true,
}: CommonProps & { href: string; icon?: boolean }) {
  const el = (
    <a href={href} target="_blank" rel="noopener noreferrer" className={classes(variant, block, className)}>
      {icon ? <WhatsAppIcon size={18} /> : null}
      <span>{children}</span>
    </a>
  );
  return magnetic ? <Magnetic>{el}</Magnetic> : el;
}
