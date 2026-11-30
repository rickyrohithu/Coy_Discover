import type { ReactNode } from "react";
import { Logo } from "./logo";

type TopBarProps = {
  title: string;
  subtitle?: string;
  right?: ReactNode;
};

export function TopBar({ title, subtitle, right }: TopBarProps) {
  return (
    <header className="safe-top shrink-0 px-5 pb-3">
      <Logo />
      <div className="mt-3 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-[42px] font-extrabold leading-[0.92] tracking-[-0.045em] text-ink">
            {title}
          </h1>
          {subtitle ? (
            <p className="mt-2 max-w-[250px] text-[13px] font-medium leading-snug text-muted">
              {subtitle}
            </p>
          ) : null}
        </div>
        {right ? <div className="shrink-0 pb-1">{right}</div> : null}
      </div>
    </header>
  );
}
