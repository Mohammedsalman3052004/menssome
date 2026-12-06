import type { ReactNode } from "react";

type Props = {
  title: string;
  intro?: string;
  children?: ReactNode;
  breadcrumbs?: ReactNode;
  tone?: "ink" | "paper";
};

export default function PageHero({ title, intro, children, breadcrumbs, tone = "ink" }: Props) {
  return (
    <section className={`page-hero page-hero--${tone}`}>
      <div className="container page-hero__inner">
        {breadcrumbs}
        <h1 className="page-hero__title">{title}</h1>
        {intro ? <p className="page-hero__intro">{intro}</p> : null}
        {children ? <div className="page-hero__actions">{children}</div> : null}
      </div>
    </section>
  );
}
