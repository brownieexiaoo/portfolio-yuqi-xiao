import { ArrowRight, ArrowUpRight, Play } from "lucide-react";
import { profile } from "../data/profile";
import { useRail } from "./Rail";
import AgentOrbit from "./AgentOrbit";

export default function Hero() {
  const { openModal, goTo } = useRail();
  const { primaryCta, secondaryCta } = profile.hero;

  return (
    <article className="card relative flex min-h-[500px] w-full flex-col justify-between overflow-hidden p-6 stage:h-full stage:max-w-[1420px] stage:overflow-visible stage:rounded-none stage:!bg-transparent stage:!bg-none stage:p-0 stage:!shadow-none stage:![backdrop-filter:none] stage:![-webkit-backdrop-filter:none]">
      <div className="relative z-10 flex items-center gap-3.5 stage:hidden">
        <img
          src={profile.portrait}
          alt={profile.name}
          className="h-12 w-12 shrink-0 rounded-full bg-subtle object-cover object-top ring-1 ring-line"
        />
        <div className="flex min-w-0 flex-col">
          <p className="text-[16px] font-medium leading-6 text-ink">{profile.name}</p>
          <p className="flex items-center gap-2 text-[15px] font-medium leading-6 text-ink2">
            <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-accent" />
            <span>{profile.role} ·</span>
            {profile.status}
          </p>
        </div>
      </div>

      <div className="relative z-10 my-auto flex flex-col gap-2.5 py-1 stage:w-[54%] stage:-translate-y-5 stage:gap-6 compact:translate-y-0 compact:gap-4">
        <div className="hidden items-center gap-3.5 stage:flex stage:w-fit">
          <img
            src={profile.portrait}
            alt={profile.name}
            className="h-11 w-11 shrink-0 rounded-full bg-subtle object-cover object-top ring-1 ring-line"
          />
          <p className="flex items-center gap-2 text-[15px] font-medium leading-6 text-ink2">
            <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-accent" />
            {profile.status}
            <span>· {profile.province}{profile.city}　{profile.timezone}</span>
          </p>
        </div>
        <div className="relative hidden py-2 stage:block">
          <span aria-hidden="true" className="hero-watermark pointer-events-none select-none print:hidden">
            PRODUCT
          </span>
          <h1 className="hero-display-title relative z-10">
            {profile.name}
            <span className="hero-display-sub mt-2 block text-[0.68em]">{profile.role}</span>
          </h1>
        </div>
        <p className="cjk-strict max-w-[520px] text-balance text-[19px] font-medium leading-[28px] tracking-[-0.02em] text-ink stage:max-w-[31em] stage:text-[clamp(1rem,1.32vw,1.25rem)] stage:font-normal stage:leading-[1.7] stage:text-ink2">
          {profile.hero.subtitle}
        </p>
        <div className="hidden items-center gap-6 stage:flex">
          <button
            type="button"
            onClick={() => goTo(primaryCta.href.slice(1))}
            className="group inline-flex items-center gap-4 rounded-full bg-accent px-5 py-3 text-[15px] font-semibold text-void"
          >
            {primaryCta.label}
            <ArrowRight size={18} className="motion-safe:transition-transform group-hover:translate-x-1" />
          </button>
          <a href={secondaryCta.href} download={profile.resumeName} className="inline-flex items-center gap-1.5 text-[15px] font-medium text-ink hover:text-accent">
            {secondaryCta.label}<ArrowUpRight size={16} />
          </a>
        </div>
      </div>

      <div className="relative z-10 flex flex-col gap-0.5 stage:flex-row stage:items-center stage:justify-between stage:gap-3 stage:border-t stage:border-[color:var(--hero-bar-line)] stage:pt-5">
        <p className="shrink-0 text-[11px] uppercase tracking-[0.18em] text-[color:var(--hero-bar-label)] stage:text-xs">代表项目</p>
        {profile.projects.map((project, index) => (
          <button
            key={project.id}
            type="button"
            aria-label={project.name}
            onClick={() => openModal({ type: "project", id: project.id })}
            className={`group flex w-fit min-w-0 items-center gap-1.5 text-[14px] font-medium leading-5 text-ink2 transition-colors hover:text-ink stage:text-[clamp(0.8125rem,1.14vw,1rem)] stage:text-[color:var(--hero-bar-item)] stage:hover:text-accent${index >= 5 ? " stage:hidden" : ""}`}
          >
            <span className="text-balance text-left underline decoration-line underline-offset-4 stage:hidden">{project.name}</span>
            <span className="hidden truncate stage:inline">{project.shortName ?? project.name}</span>
            {project.video && (
              <span aria-label="含演示视频" className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-subtle px-1.5 py-[1px] text-[10px] font-medium leading-4 text-ink3 ring-1 ring-inset ring-line stage:hidden">
                <Play aria-hidden size={8} className="fill-current text-accent" />
                演示
              </span>
            )}
            <ArrowUpRight size={14} className="hidden shrink-0 text-ink3 group-hover:text-accent stage:block" />
          </button>
        ))}
      </div>

      <div className="relative z-10 flex flex-col gap-0.5 stage:hidden">
        <p className="text-[16px] font-medium leading-6 text-ink">现居{profile.city} · {profile.province}</p>
        <p className="text-[15px] font-medium leading-6 text-ink2">{profile.timezone}</p>
      </div>

      <div className="pointer-events-none absolute -bottom-[95px] -right-[90px] h-[290px] w-[290px] opacity-45 galaxy-canvas stage:pointer-events-auto stage:bottom-auto stage:right-[-2%] stage:top-[41%] stage:aspect-square stage:h-auto stage:w-[min(60%,80dvh,800px)] stage:-translate-y-1/2 stage:cursor-crosshair stage:opacity-100 print:hidden">
        <AgentOrbit />
      </div>
    </article>
  );
}
