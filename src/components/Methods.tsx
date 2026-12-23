import { ArrowUpRight } from "lucide-react";
import { profile } from "../data/profile";
import { Card } from "./Card";
import { useRail } from "./Rail";

export default function Methods() {
  const { openModal } = useRail();

  return (
    <div className="flex flex-col gap-4 stage:flex-1">
      {profile.methods.map((m) => (
        <Card
          key={m.id}
          as="button"
          bento
          onClick={() => openModal({ type: "method", id: m.id })}
          className="group flex w-full flex-col items-stretch justify-between gap-4 p-5 text-left stage:flex-1 stage:justify-center stage:gap-4 stage:p-5 compact:gap-2 compact:p-4"
        >
          <span className="flex w-full items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-subtle px-2.5 py-1 text-[12px] font-medium text-ink2 ring-1 ring-inset ring-line">
                方法框架 {m.num}
              </span>
              <span className="text-[12px] text-ink3">{m.layers.length} 层拆解</span>
            </span>
            <ArrowUpRight
              size={14}
              className="shrink-0 text-ink3 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
            />
          </span>

          <span className="block w-full">
            <span className="block text-[16px] font-medium leading-6 text-ink stage:text-[clamp(1rem,1.45vw,1.25rem)] stage:leading-snug">{m.name}</span>
            <span className="mt-0.5 line-clamp-1 text-[14px] leading-5 text-ink2 stage:line-clamp-2">
              {m.claim}
            </span>
            <span className="mt-1.5 line-clamp-1 text-[12px] leading-4 text-ink3">
              {m.layers.map((l) => l.layer).join(" · ")}
            </span>
          </span>
        </Card>
      ))}
    </div>
  );
}
