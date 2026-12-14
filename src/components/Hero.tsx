import { ArrowUpRight, Play } from "lucide-react";
import { profile } from "../data/profile";
import { Card } from "./Card";
import { Column, useRail } from "./Rail";
import DottedGlobe from "./DottedGlobe";

export default function Hero() {
  const { openModal } = useRail();

  return (
    <Column id="top" index="01" label="介绍" size="intro">
      <Card
        className="relative flex min-h-[500px] w-full flex-col justify-between overflow-hidden p-6 stage:h-full stage:min-h-0"
        interactive={false}
      >
        <div className="relative z-10 flex items-center gap-3.5">
          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full bg-subtle ring-1 ring-line">
            <img
              src="/assets/yuqi-xiao-cartoon.webp"
              alt="肖予琪"
              className="h-full w-full object-cover object-top"
            />
          </div>
          <div className="flex min-w-0 flex-col">
            <p className="text-[16px] font-medium leading-6 text-ink">肖予琪</p>
            <p className="flex items-center gap-2 text-[15px] font-medium leading-6 text-ink2">
              <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-accent" />
              {profile.role} · 随时到岗
            </p>
          </div>
        </div>

        <div className="relative z-10 my-auto flex flex-col gap-2.5 py-1">
          <p className="cjk-strict max-w-[520px] text-balance text-[19px] font-medium leading-[28px] tracking-[-0.02em] text-ink stage:text-[25px] stage:leading-[36px]">
            {profile.hero.subtitle}
          </p>

          <div className="flex flex-col gap-0.5">
            <p className="text-[11px] uppercase tracking-[0.18em] text-ink3">代表项目</p>
            {profile.projects.map((project) => (
              <button
                key={project.id}
                type="button"
                onClick={() => openModal({ type: "project", id: project.id })}
                className="group flex w-fit items-center gap-1.5 text-[14px] font-medium leading-5 text-ink2 transition-colors hover:text-ink"
              >
                <span className="text-balance text-left underline decoration-line underline-offset-4">{project.name}</span>
                {project.video && (
                  <span
                    aria-label="含演示视频"
                    className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-subtle px-1.5 py-[1px] text-[10px] font-medium leading-4 text-ink3 ring-1 ring-inset ring-line transition-colors group-hover:text-accent"
                  >
                    <Play aria-hidden size={8} className="fill-current text-accent" />
                    演示
                  </span>
                )}
                <ArrowUpRight
                  size={12}
                  className="hidden opacity-0 transition-all duration-200 group-hover:opacity-100 stage:block"
                />
              </button>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex flex-col gap-0.5">
          <p className="text-[16px] font-medium leading-6 text-ink">现居杭州 · 浙江</p>
          <p className="text-[15px] font-medium leading-6 text-ink2">UTC+8</p>
        </div>

        <div className="print:hidden pointer-events-auto absolute -bottom-[230px] -right-[140px] h-[320px] w-[320px] opacity-50 stage:-bottom-[120px] stage:-right-[105px] stage:h-[430px] stage:w-[430px] stage:opacity-95">
          <DottedGlobe />
        </div>
      </Card>
    </Column>
  );
}
