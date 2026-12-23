import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Copy, Download, Mail, Send } from "lucide-react";
import { profile } from "../data/profile";
import { Card, GitHubIcon } from "./Card";

export default function Contact() {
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
    timerRef.current = window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div id="contact" className="flex w-full min-w-0 flex-col gap-4 stage:w-auto stage:flex-[1_1_44%]">
        {/* 上卡：完整卡通形象名片卡（左侧状态与身份，右侧无框全身立绘，微点阵呼应首屏地球） */}
        <Card
          className="group relative flex min-h-[188px] flex-col justify-between overflow-hidden p-5 stage:flex-[2_1_0%] stage:p-[clamp(1.25rem,1.7vw,1.625rem)] compact:p-5"
          interactive={false}
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-25"
            style={{
              backgroundImage:
                "radial-gradient(circle, var(--text-ink3) 1px, transparent 1px)",
              backgroundSize: "14px 14px",
              maskImage:
                "radial-gradient(ellipse 80% 90% at 78% 52%, black 15%, transparent 78%)",
              WebkitMaskImage:
                "radial-gradient(ellipse 80% 90% at 78% 52%, black 15%, transparent 78%)",
            }}
          />

          <div className="relative z-10 flex w-[138px] flex-1 flex-col justify-between stage:w-1/2 stage:justify-center stage:gap-4">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-subtle px-2.5 py-1 text-[11px] font-medium leading-4 text-ink2 ring-1 ring-inset ring-line">
              <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
              {profile.status}
            </span>

            <div className="mt-6 stage:mt-0">
              <p className="text-[19px] font-medium leading-6 tracking-[-0.01em] text-ink stage:text-[clamp(1.1875rem,1.6vw,1.625rem)] stage:leading-snug">
                {profile.name}
              </p>
              <p className="mt-1 text-[12px] font-medium leading-4 text-ink2">{profile.role}</p>
              <p className="mt-0.5 text-[11px] leading-4 text-ink3">现居{profile.province}{profile.city}</p>
            </div>
          </div>

          <img
            src={profile.portrait}
            alt={`${profile.name} 卡通形象`}
            className="pointer-events-none absolute bottom-2 right-3 h-[176px] w-auto select-none object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.28)] transition-transform duration-300 group-hover:-translate-y-0.5 stage:h-[calc(100%_-_1rem)] stage:max-w-[55%] stage:object-right-bottom"
          />
        </Card>

        {/* 下卡：合并的邮箱区 + GitHub 入口 + 简历下载主按钮 */}
        <Card
          className="flex flex-1 flex-col justify-between gap-4 p-5 stage:flex-[3_1_0%] stage:justify-center stage:p-[clamp(1.25rem,1.7vw,1.625rem)] compact:p-5"
          interactive={false}
        >
          <div>
            <p className="cjk-strict text-[16px] font-medium leading-6 text-ink stage:text-[clamp(1rem,1.35vw,1.25rem)] stage:leading-snug">
              {profile.contact.headline}
            </p>

            <div className="mt-3.5 flex flex-col gap-2.5">
              {/* 邮箱合并区：地址完整展示 + 复制图标 + 发邮件图标在同一模块内 */}
              <div className="rounded-2xl bg-subtle p-3 ring-1 ring-inset ring-line">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium leading-4 text-ink3">
                    <Mail size={12} className="shrink-0 text-ink2" />
                    {copied ? (
                      <span aria-live="polite" className="text-accent">
                        已复制邮箱
                      </span>
                    ) : (
                      "邮箱"
                    )}
                  </span>

                  <div className="print:hidden flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={copyEmail}
                      title={`复制邮箱：${profile.contact.email}`}
                      aria-label={`复制邮箱 ${profile.contact.email}`}
                      className={`grid h-6 w-6 place-items-center rounded-md transition-colors ${
                        copied
                          ? "bg-panel text-accent ring-1 ring-inset ring-line"
                          : "text-ink2 hover:bg-panel hover:text-ink"
                      }`}
                    >
                      {copied ? <Check size={12} /> : <Copy size={12} />}
                    </button>
                    <a
                      href={`mailto:${profile.contact.email}`}
                      title={`发送邮件至 ${profile.contact.email}`}
                      aria-label={`发送邮件至 ${profile.contact.email}`}
                      className="grid h-6 w-6 place-items-center rounded-md text-ink2 transition-colors hover:bg-panel hover:text-ink"
                    >
                      <Send size={12} />
                    </a>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={copyEmail}
                  title="点击复制邮箱"
                  className="mt-1.5 block w-full text-left text-[13px] font-medium leading-5 text-ink transition-opacity hover:opacity-80"
                >
                  {profile.contact.email}
                </button>
              </div>

              {/* GitHub 独立入口 */}
              <a
                href={profile.contact.github.href}
                target="_blank"
                rel="noopener noreferrer"
                title={profile.contact.github.label}
                aria-label={`GitHub ${profile.contact.github.label}`}
                className="group block rounded-2xl bg-subtle p-3 ring-1 ring-inset ring-line transition-colors hover:bg-panelHover"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium leading-4 text-ink3">
                    <GitHubIcon size={12} className="text-ink2 transition-colors group-hover:text-ink" />
                    GitHub
                  </span>
                  <ArrowUpRight
                    size={13}
                    className="print:hidden shrink-0 text-ink3 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
                  />
                </div>
                <p className="mt-1.5 truncate text-[13px] font-medium leading-5 text-ink">
                  {profile.contact.github.label}
                </p>
              </a>
            </div>
          </div>

          <a
            href={profile.hero.secondaryCta.href}
            download={profile.resumeName}
            className="flex h-10 w-full items-center justify-center gap-2 rounded-[12px] bg-ink text-[14px] font-medium text-void transition-opacity hover:opacity-90 stage:shrink-0"
          >
            <Download size={14} />
            下载简历 PDF
          </a>
        </Card>
    </div>
  );
}
