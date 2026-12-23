import { useEffect, useRef, useState } from "react";
import { Check, Download, Mail, Moon, Sun } from "lucide-react";
import { profile, sections } from "../data/content";
import { useRail } from "./railContext";

export default function Navbar() {
  const { activeId, goTo, theme, toggleTheme } = useRail();
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.contact.email);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = profile.contact.email;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(textarea);
      if (!ok) return;
    }
    setCopied(true);
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <header
      className="no-print print:hidden pointer-events-none fixed inset-x-0 top-4 z-40 flex items-center justify-center px-5 stage:top-7 compact:top-2 stage:px-6"
      aria-label="舞台顶部控制"
    >
      <div className="pointer-events-auto flex w-full items-center justify-between gap-2.5 stage:w-auto stage:justify-center">
        {/* Iconic 64x36 segmented Dark/Light toggle from horizontal.framer.website */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === "dark" ? "切换到亮色模式" : "切换到暗色模式"}
          title={theme === "dark" ? "切换到亮色模式" : "切换到暗色模式"}
          className="glass-chrome relative flex h-9 w-16 shrink-0 items-center rounded-[10px] p-1 transition-colors duration-200"
        >
          <span
            aria-hidden
            className={`absolute top-1 h-7 w-7 rounded-[6px] transition-transform duration-200 ease-stage ${
              theme === "dark"
                ? "translate-x-7 bg-white/[0.14] shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_6px_rgba(0,0,0,0.28)]"
                : "translate-x-0 bg-white/90 shadow-[0_1px_3px_rgba(24,24,27,0.12)]"
            }`}
          />
          <span className="relative z-10 grid h-7 w-7 place-items-center text-ink2">
            <Sun size={14} className={theme === "light" ? "text-ink" : "text-ink3"} />
          </span>
          <span className="relative z-10 grid h-7 w-7 place-items-center text-ink2">
            <Moon size={14} className={theme === "dark" ? "text-ink" : "text-ink3"} />
          </span>
        </button>

        {/* Mobile quick actions: email copy + resume PDF download */}
        <div
          className="glass-chrome flex h-9 items-center gap-1 rounded-[10px] p-1 stage:hidden"
          aria-label="快捷联系与简历"
        >
          <button
            type="button"
            onClick={copyEmail}
            title={`复制邮箱：${profile.contact.email}`}
            aria-label={`复制邮箱 ${profile.contact.email}`}
            className={`inline-flex h-7 items-center justify-center rounded-[6px] transition-colors ${
              copied
                ? "gap-1 bg-subtle px-2 text-accent"
                : "w-7 text-ink2 hover:bg-subtle hover:text-ink"
            }`}
          >
            {copied ? (
              <>
                <Check size={12} className="shrink-0" />
                <span aria-live="polite" className="text-[11px] font-medium leading-none">
                  已复制
                </span>
              </>
            ) : (
              <Mail size={14} className="shrink-0" />
            )}
          </button>
          <a
            href={profile.hero.secondaryCta.href}
            download={profile.resumeName}
            aria-label="下载简历 PDF"
            className="inline-flex h-7 items-center gap-1.5 rounded-[6px] bg-ink px-3 text-[12px] font-medium text-void transition-opacity hover:opacity-90"
          >
            <Download size={12} />
            简历 PDF
          </a>
        </div>

        {/* Subtle floating section pill navigation */}
        <nav
          aria-label="横向章节跳转"
          className="glass-chrome hidden items-center gap-0.5 rounded-[10px] p-1 stage:flex"
        >
          {sections.map((item) => {
            const isActive = activeId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? "location" : undefined}
                onClick={() => goTo(item.id)}
                className={`h-7 rounded-[6px] px-2.5 text-[12px] font-medium transition-all duration-200 ${
                  isActive
                    ? theme === "dark"
                      ? "bg-white/[0.12] text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_1px_2px_rgba(0,0,0,0.2)]"
                      : "bg-zinc-900/[0.07] text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_1px_2px_rgba(24,24,27,0.06)]"
                    : "text-ink2 hover:bg-subtle hover:text-ink"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
