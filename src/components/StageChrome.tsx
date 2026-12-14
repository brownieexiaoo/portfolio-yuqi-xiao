import { useEffect, useRef, useState } from "react";
import { Check, Mail } from "lucide-react";
import { profile } from "../data/profile";
import { GitHubIcon } from "./Card";
import { useRail } from "./railContext";

export default function StageChrome() {
  const { goTo } = useRail();
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.contact.email);
    } catch {
      return;
    }
    setCopied(true);
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <footer className="no-print pointer-events-none flex items-center justify-center px-6 py-10 stage:fixed stage:inset-x-0 stage:bottom-7 compact:bottom-2 stage:z-30 stage:py-0">
      <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-x-2 gap-y-1.5 text-[15px] font-medium text-ink">
        <span>© 2026 {profile.name}</span>
        <span className="text-ink2">·</span>
        <button
          type="button"
          onClick={() => goTo("contact")}
          className="text-ink2 transition-colors hover:text-ink"
        >
          @{profile.role}
        </button>

        <span aria-hidden className="mx-1 h-3.5 w-px bg-line" />

        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            onClick={copyEmail}
            title={profile.contact.email}
            aria-label={`复制邮箱 ${profile.contact.email}`}
            className={`inline-flex h-7 items-center justify-center rounded-full transition-colors ${
              copied
                ? "gap-1 bg-subtle px-2 text-accent"
                : "w-7 text-ink2 hover:bg-subtle hover:text-ink"
            }`}
          >
            {copied ? (
              <>
                <Check size={13} className="shrink-0" />
                <span aria-live="polite" className="text-[11px] font-medium leading-none">
                  已复制
                </span>
              </>
            ) : (
              <Mail size={14} className="shrink-0" />
            )}
          </button>

          <a
            href={profile.contact.github.href}
            target="_blank"
            rel="noopener noreferrer"
            title="GitHub"
            aria-label="GitHub"
            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-ink2 transition-colors hover:bg-subtle hover:text-ink"
          >
            <GitHubIcon size={14} />
          </a>
        </div>
      </div>
    </footer>
  );
}
