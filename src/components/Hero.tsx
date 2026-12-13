import { ArrowUpRight, Play } from "lucide-react";
import { Card } from "./Card";
import { Column, useRail } from "./Rail";
import DottedGlobe from "./DottedGlobe";

const heroLinks: Array<{ id: string; label: string; hasVideo?: boolean }> = [
  { id: "omni-mem", label: "omni-mem · 跨 Agent 轻量记忆框架", hasVideo: true },
  { id: "p6", label: "饰品积木式出图 Skill（开源）", hasVideo: true },
  { id: "p1", label: "Dify 私有化中台 · 11 条工作流", hasVideo: true },
  { id: "p2", label: "妙博士助学机与 RAG 命题" },
  { id: "p3", label: "小风知识库 Agent" },
];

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
              离职 · 随时到岗 · AI 产品经理
            </p>
          </div>
        </div>

        <div className="relative z-10 my-auto flex flex-col gap-2.5 py-1">
          <p className="cjk-strict max-w-[520px] text-[19px] font-medium leading-[28px] tracking-[-0.02em] text-ink stage:text-[25px] stage:leading-[36px]">
            爱丁堡大学认知科学（AI）硕士，两年 AIGC 产品落地。擅长在模型能力、体验与成本之间做可验证的取舍。
          </p>

          <div className="flex flex-col gap-0.5">
            <p className="text-[11px] uppercase tracking-[0.18em] text-ink3">代表项目</p>
            {heroLinks.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => openModal({ type: "project", id: link.id })}
                className="group flex w-fit items-center gap-1.5 text-[14px] font-medium leading-5 text-ink2 transition-colors hover:text-ink"
              >
                <span className="underline decoration-line underline-offset-4">{link.label}</span>
                {link.hasVideo && (
                  <span
                    aria-label="含演示视频"
                    className="inline-flex items-center gap-0.5 rounded-full bg-subtle px-1.5 py-[1px] text-[10px] font-medium leading-4 text-ink3 ring-1 ring-inset ring-line transition-colors group-hover:text-accent"
                  >
                    <Play aria-hidden size={8} className="fill-current text-accent" />
                    演示
                  </span>
                )}
                <ArrowUpRight
                  size={12}
                  className="opacity-0 transition-all duration-200 group-hover:opacity-100"
                />
              </button>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex flex-col gap-0.5">
          <p className="text-[16px] font-medium leading-6 text-ink">现居浙江杭州</p>
          <p className="text-[15px] font-medium leading-6 text-ink2">UTC/GMT +8 hours</p>
        </div>

        <div className="print:hidden pointer-events-auto absolute -bottom-[230px] -right-[140px] h-[320px] w-[320px] opacity-50 stage:-bottom-[120px] stage:-right-[105px] stage:h-[430px] stage:w-[430px] stage:opacity-95">
          <DottedGlobe />
        </div>
      </Card>
    </Column>
  );
}
