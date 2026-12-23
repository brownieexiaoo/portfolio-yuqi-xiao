import { ArrowRight, ArrowUpRight, Play } from "lucide-react";
import { profile } from "../data/profile";
import { useRail } from "./Rail";
import DottedGlobe from "./DottedGlobe";

export default function Hero() {
  const { openModal, goTo } = useRail();
  const { primaryCta, secondaryCta } = profile.hero;

  return (
    <article className="card relative flex min-h-[500px] w-full flex-col justify-between overflow-hidden p-6 stage:h-full stage:max-w-[1420px] stage:rounded-none stage:!bg-transparent stage:p-0 stage:!shadow-none">
      <div className="relative z-10 flex items-center gap-3.5 stage:w-fit">
        <img
          src={profile.portrait}
          alt={profile.name}
          className="h-12 w-12 shrink-0 rounded-full bg-subtle object-cover object-top ring-1 ring-line stage:h-11 stage:w-11"
        />
        <div className="flex min-w-0 flex-col">
          <p className="text-[16px] font-medium leading-6 text-ink stage:hidden">{profile.name}</p>
          <p className="flex items-center gap-2 text-[15px] font-medium leading-6 text-ink2">
            <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-accent" />
            <span className="stage:hidden">{profile.role} ·</span>
            {profile.status}
            <span className="hidden stage:inline">· {profile.province}{profile.city}　{profile.timezone}</span>
          </p>
        </div>
      </div>

      <div className="relative z-10 my-auto flex flex-col gap-2.5 py-1 stage:w-[53%] stage:gap-6 compact:gap-4">
        <h1 className="hidden font-semibold leading-[1.06] tracking-[-0.05em] text-ink stage:block stage:text-[clamp(3.5rem,min(6.6vw,10dvh),6.25rem)]">
          {profile.name}
          <span className="mt-3 block text-[0.73em] font-medium tracking-[-0.04em]">{profile.role}<span className="text-accent">.</span></span>
        </h1>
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

      <div className="relative z-10 flex flex-col gap-0.5 stage:flex-row stage:items-center stage:justify-between stage:gap-3 stage:border-t stage:border-line stage:pt-5">
        <p className="shrink-0 text-[11px] uppercase tracking-[0.18em] text-ink3 stage:text-xs">代表项目</p>
        {profile.projects.map((project, index) => (
          <button
            key={project.id}
            type="button"
            aria-label={project.name}
            onClick={() => openModal({ type: "project", id: project.id })}
            className={`group flex w-fit min-w-0 items-center gap-1.5 text-[14px] font-medium leading-5 text-ink2 transition-colors hover:text-ink stage:text-[clamp(0.8125rem,1.14vw,1rem)] stage:hover:text-accent${index >= 5 ? " stage:hidden" : ""}`}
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

      <div className="pointer-events-auto absolute -bottom-[230px] -right-[140px] h-[320px] w-[320px] opacity-50 stage:bottom-auto stage:right-0 stage:top-[46%] stage:aspect-square stage:h-auto stage:w-[min(48%,62dvh,605px)] stage:-translate-y-1/2 stage:opacity-100 print:hidden">
        <div aria-hidden className="pointer-events-none absolute inset-0 hidden rounded-full bg-[radial-gradient(circle_at_center,var(--accent),transparent_69%)] opacity-[0.12] stage:block" />
        <DottedGlobe />
      </div>
    </article>
  );
}
