"use client";

import { useId, useState, type ReactNode } from "react";

type ItemProps = {
  title: string;
  defaultOpen?: boolean;
  children: ReactNode;
};

export function AccordionItem({ title, defaultOpen = false, children }: ItemProps) {
  const [open, setOpen] = useState(defaultOpen);
  const panelId = useId();

  return (
    <div className="acc-item" data-open={open ? "true" : "false"}>
      <button
        type="button"
        className="acc-trigger"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
      >
        <span>{title}</span>
        <span className="acc-icon" aria-hidden="true" />
      </button>
      <div id={panelId} className="acc-panel" aria-hidden={!open}>
        <div className="acc-panel__inner">
          <div className="accordion__body">{children}</div>
        </div>
      </div>
    </div>
  );
}

export function Accordion({ children }: { children: ReactNode }) {
  return <div className="accordion">{children}</div>;
}
