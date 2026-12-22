import { ArrowUpRight } from "lucide-react";
import { profile } from "../data/profile";
import { Card, SpriteIcon } from "./Card";
import { useRail } from "./Rail";

const arrow = <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-ink3/65 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />;
const grid = "grid gap-4 stage:flex-1 stage:grid-cols-[minmax(0,1.22fr)_minmax(0,1fr)] stage:grid-rows-2";
const featured = "group flex min-h-[164px] min-w-0 flex-col justify-between gap-4 p-5 stage:row-span-2";
const small = "group flex min-h-[112px] min-w-0 flex-col justify-between gap-3 p-4";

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
  const [lead, ...threads] = profile.threads;

  return (
    <div className="flex flex-col gap-4 stage:flex-1">
      <div className={grid}>
        <Card bento onClick={() => openModal({ type: "project", id: main.projectId })} className={featured}>
          <div className="flex items-start justify-between">
            <Glyph name={main.icon} />
            {arrow}
          </div>
          <div>
            <p className="text-[28px] font-semibold leading-8 tracking-tight text-ink stage:text-[clamp(1.75rem,2.5vw,2.75rem)] stage:leading-none">{main.value}</p>
            <p className="mt-1 text-[15px] font-medium leading-5 text-ink">{main.label}</p>
            <p className="mt-0.5 text-[13px] leading-4 text-ink2">{main.note}</p>
          </div>
        </Card>
        {stats.map((stat) => (
          <Card key={stat.label} bento onClick={() => openModal({ type: "project", id: stat.projectId })} className={small}>
            <div className="flex items-center justify-between">
              <SpriteIcon name={stat.icon} className="h-4 w-4 text-ink2" />
              <span className="text-[15px] font-semibold tracking-tight text-ink stage:text-[clamp(0.9375rem,1.35vw,1.25rem)]">{stat.value}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-[13px] font-medium leading-4 text-ink2 transition-colors group-hover:text-ink">{stat.label}</p>
              {arrow}
            </div>
          </Card>
        ))}
      </div>

      <div className={grid}>
        <Card bento onClick={() => openModal({ type: "thread", id: lead.id })} className={featured}>
          <div className="flex items-start justify-between gap-2">
            <Glyph name={lead.icon} />
            <span className="inline-flex items-center gap-1 text-[12px] text-ink3">主线 · {lead.label}{arrow}</span>
          </div>
          <div>
            <p className="text-[14px] font-medium leading-5 text-ink stage:text-[clamp(0.875rem,1.15vw,1.125rem)] stage:leading-snug">{lead.teaser}</p>
            <p className="mt-1 line-clamp-3 text-[12px] leading-5 text-ink2">{lead.caption}</p>
          </div>
        </Card>
        {threads.map((thread) => (
          <Card key={thread.id} bento onClick={() => openModal({ type: "thread", id: thread.id })} className={small}>
            <div className="flex items-start justify-between gap-1.5">
              <SpriteIcon name={thread.icon} className="h-4 w-4 shrink-0 text-ink2" />
              <span className="inline-flex items-center gap-1 text-[12px] text-ink3">主线 · {thread.label}{arrow}</span>
            </div>
            <p className="text-[13px] font-medium leading-5 text-ink">{thread.line}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
