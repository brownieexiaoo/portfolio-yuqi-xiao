import { ArrowUpRight } from "lucide-react";
import { profile } from "../data/profile";
import { Card, SpriteIcon } from "./Card";
import { useRail } from "./Rail";

const arrow = <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-ink3/65 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />;
const grid = "grid gap-4 stage:h-[44%] stage:grid-cols-[minmax(0,1.22fr)_minmax(0,1fr)] stage:grid-rows-2";
const featured = "group flex min-h-[164px] min-w-0 flex-col justify-between gap-4 p-5 stage:row-span-2 stage:p-6";
const small = "group flex min-h-[112px] min-w-0 flex-col justify-between gap-3 p-4 stage:min-h-0 stage:gap-2";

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

  return (
    <div className="flex flex-col gap-4 stage:flex-1">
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
              <p className="text-[13px] font-medium leading-4 text-ink2 transition-colors group-hover:text-ink">{stat.label}</p>
              {arrow}
            </div>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 stage:flex-1 stage:auto-rows-fr">
        {profile.threads.map((thread) => (
          <Card key={thread.id} bento onClick={() => openModal({ type: "thread", id: thread.id })}
            className={`group flex flex-col justify-between gap-3 stage:min-h-0 stage:flex-row stage:items-center stage:gap-4 stage:px-6 stage:py-3 ${thread.caption ? "min-h-[164px] p-5" : "min-h-[112px] p-4"}`}>
            <div className="flex items-center justify-between gap-2">
              <span className={thread.caption ? "" : "hidden stage:block"}><Glyph name={thread.icon} /></span>
              {!thread.caption && <SpriteIcon name={thread.icon} className="h-4 w-4 text-ink2 stage:hidden" />}
              <span className="inline-flex items-center gap-1 text-[12px] text-ink3 stage:hidden">主线 · {thread.label}{arrow}</span>
            </div>
            <div className="stage:flex-1">
              <p className="hidden text-[12px] text-ink2 stage:block">{thread.label}</p>
              <p className="text-[14px] font-medium leading-5 text-ink stage:mt-1 stage:text-[16px]">{thread.teaser ?? thread.line}</p>
              {thread.caption && <p className="mt-1 text-[12px] leading-5 text-ink2 stage:hidden">{thread.caption}</p>}
            </div>
            <span className="hidden stage:block">{arrow}</span>
          </Card>
        ))}
      </div>
    </div>
  );
}
