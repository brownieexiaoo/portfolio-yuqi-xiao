import type { KeyboardEvent, ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";

/** Base surface matching horizontal.framer.website cards (20px or 24px radius, inset 1px hairline). */
export function Card({
  children,
  className = "",
  as: Component = "article",
  bento = false,
  interactive = true,
  onClick,
}: {
  children: ReactNode;
  className?: string;
  as?: "article" | "div" | "section" | "button";
  bento?: boolean;
  interactive?: boolean;
  onClick?: () => void;
}) {
  const customButton = Component !== "button" && onClick;
  return (
    <Component
      onClick={onClick}
      role={customButton ? "button" : undefined}
      tabIndex={customButton ? 0 : undefined}
      onKeyDown={customButton ? (event: KeyboardEvent<HTMLElement>) => {
        if (event.target !== event.currentTarget || (event.key !== "Enter" && event.key !== " ")) return;
        event.preventDefault();
        if (!event.repeat) customButton();
      } : undefined}
      className={`card ${bento ? "card-bento" : ""} ${
        interactive ? "card-hover" : ""
      } ${onClick ? "cursor-pointer text-left" : ""} ${className}`}
    >
      {children}
    </Component>
  );
}

/** Local SVG sprite glyph inlined once in App.tsx from src/assets/skills-sprite.svg */
export function SpriteIcon({
  name,
  className = "h-5 w-5",
}: {
  name: string;
  className?: string;
}) {
  return (
    <svg aria-hidden="true" className={`shrink-0 ${className}`}>
      <use href={`#${name}`} />
    </svg>
  );
}

/** Local GitHub Octocat icon using currentColor (no external CDN). */
export function GitHubIcon({
  className = "",
  size = 16,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="currentColor"
      className={`shrink-0 ${className}`}
    >
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

/** Subtle category or section label inside a card. */
export function CardLabel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <p className={`text-[12px] font-medium tracking-[0.04em] text-ink2 ${className}`}>
      {children}
    </p>
  );
}

export function Meta({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <p className={`text-[13px] leading-5 text-ink2 ${className}`}>{children}</p>;
}

export function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full bg-subtle px-2.5 py-1 text-[11px] font-medium text-ink2 ring-1 ring-inset ring-line">
      {children}
    </span>
  );
}

export function Stat({
  value,
  label,
  note,
}: {
  value: string;
  label: string;
  note?: string;
}) {
  return (
    <div>
      <p className="text-[22px] font-semibold tracking-tight text-ink">{value}</p>
      <p className="mt-0.5 text-[12px] font-medium leading-4 text-ink2">
        {label}
        {note && <span className="mt-0.5 block text-[11px] font-normal text-ink3">{note}</span>}
      </p>
    </div>
  );
}

export function ArrowLink({
  href,
  children,
  download,
  onClick,
}: {
  href?: string;
  children: ReactNode;
  download?: string;
  onClick?: () => void;
}) {
  const cls =
    "group inline-flex items-center gap-1 text-[13px] font-medium text-ink2 transition-colors hover:text-ink";
  const inner = (
    <>
      {children}
      <ArrowUpRight
        size={14}
        className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
      />
    </>
  );
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={cls}>
        {inner}
      </button>
    );
  }
  return (
    <a href={href} download={download} className={cls}>
      {inner}
    </a>
  );
}
