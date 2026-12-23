import { ArrowUpRight } from "lucide-react";
import { SKILLS } from "../data/content";
import { profile } from "../data/profile";
import { Card, SpriteIcon } from "./Card";
import { useRail } from "./Rail";

const arrow = <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-ink3/65 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink group-focus-visible:text-ink" />;
const grid = "grid gap-4 stage:h-[44%] stage:grid-cols-[minmax(0,1.22fr)_minmax(0,1fr)] stage:grid-rows-2";
const featured = "group flex min-h-[164px] min-w-0 flex-col justify-between gap-4 p-5 stage:row-span-2 stage:p-6";
const small = "group flex min-h-[112px] min-w-0 flex-col justify-between gap-3 p-4 stage:min-h-0 stage:gap-2";

const SKILL_SPLIT = Math.ceil(SKILLS.length / 2);
const SKILL_ROWS = [
  { key: "row-1", items: SKILLS.slice(0, SKILL_SPLIT), animClass: "animate-marquee" },
  { key: "row-2", items: SKILLS.slice(SKILL_SPLIT), animClass: "animate-marquee-reverse" },
] as const;

function Glyph({ name }: { name: string }) {
  return (
    <span className="grid h-9 w-9 place-items-center rounded-xl bg-subtle ring-1 ring-line">
      <SpriteIcon name={name} className="h-4 w-4 text-ink" />
    </span>
  );
}

export default function About() {
  const { openModal } = useRail();
  const [main, ...stats] = profile.stats;
  const totalSkills =
    profile.stacks.aigc.length +
    profile.stacks.vibe.length +
    profile.stacks.product.length;

  return (
    <div className="flex flex-col gap-4 stage:min-h-0 stage:flex-1">
      <div className={grid}>
        <Card bento onClick={() => openModal({ type: "project", id: main.projectId })} className={featured}>
          <div className="flex items-start justify-between">
            <Glyph name={main.icon} />
            {arrow}
          </div>
          <div>
            <p className="text-[28px] font-semibold leading-8 tracking-tight text-ink stage:text-[clamp(2.5rem,3.6vw,3.75rem)] stage:leading-none">{main.value}</p>
            <p className="mt-1 text-[15px] font-medium leading-5 text-ink">{main.label}</p>
            <p className="mt-0.5 text-[13px] leading-4 text-ink2">{main.note}</p>
          </div>
        </Card>
        {stats.map((stat) => (
          <Card key={stat.label} bento onClick={() => openModal({ type: "project", id: stat.projectId })} className={small}>
            <div className="flex items-center justify-between">
              <SpriteIcon name={stat.icon} className="h-4 w-4 text-ink2" />
              <span className="text-[15px] font-semibold tracking-tight text-ink stage:text-[clamp(1.375rem,1.8vw,1.875rem)] stage:leading-none">{stat.value}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[13px] font-medium leading-4 text-ink2 transition-colors group-hover:text-ink group-focus-visible:text-ink">{stat.label}</p>
              {arrow}
            </div>
          </Card>
        ))}
      </div>

      <Card
        bento
        as="button"
        onClick={() => openModal({ type: "skills" })}
        className="group flex min-h-[210px] min-w-0 flex-col justify-between overflow-hidden p-5 text-left stage:min-h-0 stage:flex-1 compact:py-4 print:hidden"
      >
        <span className="flex w-full items-start justify-between gap-3">
          <span className="min-w-0">
            <span className="block text-[15px] font-medium leading-5 text-ink">
              核心能力与工具栈
            </span>
            <span className="mt-0.5 block text-[12px] leading-4 text-ink3">
              AIGC · Vibe Coding · 产品工程
            </span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-subtle px-2.5 py-0.5 text-[11px] font-medium leading-4 text-ink2 ring-1 ring-inset ring-line transition-colors group-hover:text-ink group-hover:ring-ink3 group-focus-visible:text-ink group-focus-visible:ring-ink3">
            <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
            <span>能力全景 · {totalSkills} 项</span>
            <ArrowUpRight
              aria-hidden="true"
              className="h-3 w-3 shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </span>
        </span>

        <span className="marquee-mask flex w-full flex-col gap-3 overflow-hidden py-0.5 compact:gap-2">
          {SKILL_ROWS.map((row) => (
            <span
              key={row.key}
              className={`flex w-max items-center ${row.animClass} group-hover:[animation-play-state:paused]`}
            >
              {[0, 1].map((dup) => (
                <span
                  key={dup}
                  aria-hidden={dup === 1 || undefined}
                  className="flex shrink-0 items-center gap-5 pr-5"
                >
                  {row.items.map((skill) => (
                    <span
                      key={`${row.key}-${dup}-${skill.label}`}
                      className="flex min-w-[84px] shrink-0 flex-col items-center gap-1"
                    >
                      <span className="grid h-9 w-9 place-items-center rounded-xl bg-subtle ring-1 ring-line transition-colors group-hover:ring-ink3">
                        <SpriteIcon name={skill.icon} className="h-4 w-4 text-ink" />
                      </span>
                      <span className="whitespace-nowrap text-[11px] font-medium leading-4 text-ink2 transition-colors group-hover:text-ink">
                        {skill.label}
                      </span>
                    </span>
                  ))}
                </span>
              ))}
            </span>
          ))}
        </span>
      </Card>
    </div>
  );
}
