import { ArrowUpRight } from "lucide-react";
import { Card, SpriteIcon } from "./Card";
import { Column, useRail } from "./Rail";

export default function About() {
  const { openModal } = useRail();

  return (
    <Column id="about" index="02" label="成果与主线" size="bento">
      <div className="flex flex-col gap-4 stage:h-full">
        <div className="grid grid-cols-1 gap-4 stage:h-[252px] stage:grid-cols-[229px_183px] print:h-auto">
          <Card
            bento
            onClick={() => openModal({ type: "project", id: "p2" })}
            className="group flex min-h-[164px] flex-col justify-between gap-4 p-5 stage:h-[252px] print:h-auto"
          >
            <div className="flex items-start justify-between">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-subtle ring-1 ring-line">
                <SpriteIcon name="icon-sparkles" className="h-4 w-4 text-ink" />
              </span>
              <ArrowUpRight className="h-4 w-4 text-ink3/75 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
            </div>
            <div>
              <p className="text-[28px] font-semibold leading-8 tracking-tight text-ink">500+</p>
              <p className="mt-1 text-[15px] font-medium leading-5 text-ink">学校完成落地安装</p>
              <p className="mt-0.5 text-[13px] leading-4 text-ink2">妙博士 AI 助学机（产品整体）</p>
            </div>
          </Card>

          <div className="flex flex-col gap-4 stage:h-[252px] print:h-auto">
            <Card
              bento
              onClick={() => openModal({ type: "project", id: "p2" })}
              className="group flex min-h-[112px] flex-col justify-between gap-3 p-4 stage:h-[118px] print:h-auto"
            >
              <div className="flex items-center justify-between">
                <SpriteIcon name="icon-database-search" className="h-4 w-4 text-ink2" />
                <span className="text-[15px] font-semibold tracking-tight text-ink">&gt;70%</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <p className="text-[13px] font-medium leading-4 text-ink2 transition-colors group-hover:text-ink">
                  英语选材效率提升
                </p>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-ink3/65 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
              </div>
            </Card>

            <Card
              bento
              onClick={() => openModal({ type: "project", id: "p3" })}
              className="group flex min-h-[112px] flex-col justify-between gap-3 p-4 stage:h-[118px] print:h-auto"
            >
              <div className="flex items-center justify-between">
                <SpriteIcon name="icon-bot" className="h-4 w-4 text-ink2" />
                <span className="text-[15px] font-semibold tracking-tight text-ink">−60%</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <p className="text-[13px] font-medium leading-4 text-ink2 transition-colors group-hover:text-ink">
                  新人熟悉产品周期
                </p>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-ink3/65 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
              </div>
            </Card>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 stage:h-[252px] stage:grid-cols-[229px_183px] print:h-auto">
          <Card
            bento
            onClick={() => openModal({ type: "thread", id: "t1" })}
            className="group flex min-h-[164px] flex-col justify-between gap-4 p-5 stage:h-[252px] print:h-auto"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-subtle ring-1 ring-line">
                <SpriteIcon name="icon-layers" className="h-4 w-4 text-ink" />
              </span>
              <span className="inline-flex items-center gap-1 text-[12px] text-ink3">
                主线 · 技术理解
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-ink3/65 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
              </span>
            </div>
            <div>
              <p className="text-[14px] font-medium leading-5 text-ink">
                为什么选 Dify 而非继续自研
              </p>
              <p className="mt-1 line-clamp-3 text-[12px] leading-5 text-ink2">
                底层开源引擎 + 上层业务中台，补齐权限与多租户隔离
              </p>
            </div>
          </Card>

          <div className="flex flex-col gap-4 stage:h-[252px] print:h-auto">
            <Card
              bento
              onClick={() => openModal({ type: "thread", id: "t2" })}
              className="group flex min-h-[112px] flex-col justify-between gap-3 p-4 stage:h-[118px] print:h-auto"
            >
              <div className="flex items-start justify-between gap-1.5">
                <SpriteIcon name="icon-workflow" className="h-4 w-4 shrink-0 text-ink2" />
                <span className="inline-flex items-center gap-1 text-[12px] text-ink3">
                  主线 · 场景设计
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-ink3/65 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
                </span>
              </div>
              <p className="text-[13px] font-medium leading-5 text-ink">
                把业务痛点翻译成 AI 方案
              </p>
            </Card>

            <Card
              bento
              onClick={() => openModal({ type: "thread", id: "t3" })}
              className="group flex min-h-[112px] flex-col justify-between gap-3 p-4 stage:h-[118px] print:h-auto"
            >
              <div className="flex items-start justify-between gap-1.5">
                <SpriteIcon name="icon-badge-check" className="h-4 w-4 shrink-0 text-ink2" />
                <span className="inline-flex items-center gap-1 text-[12px] text-ink3">
                  主线 · 落地闭环
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-ink3/65 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
                </span>
              </div>
              <p className="text-[13px] font-medium leading-5 text-ink">
                上线之后，怎么证明效果
              </p>
            </Card>
          </div>
        </div>
      </div>
    </Column>
  );
}
