import { Fragment, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { generatedAssets } from "../data/generatedAssets";
import { Card, SpriteIcon } from "./Card";
import { Column, useRail } from "./Rail";

type Slide = {
  projectId: string;
  title: string;
  cover: { src: string; alt: string };
  rawImage?: boolean;
  containImage?: boolean;
  badge: string;
  nodes: string[];
  note: string;
};

/** 架构链路只还原已验证结构；BM25 / Rerank / Query 改写保留“方法框架”口径。 */
const SLIDES: Slide[] = [
  {
    projectId: "omni-mem",
    title: "omni-mem 跨 Agent 轻量记忆链路",
    cover: {
      src: "/generated/project-omni-mem-arch.webp",
      alt: "omni-mem 跨 Agent 轻量个人记忆架构图",
    },
    rawImage: true,
    containImage: true,
    badge: "MIT 开源 · 含 0:58 演示短片",
    nodes: [
      "多 Agent 统一入口",
      "按需分级加载",
      "增量轻提示 + 周体检",
      "本地只读 MCP & Git 同步",
    ],
    note: "取舍：纯标准 Markdown 不绑工具，零后台运行成本；借 Git 私有仓库多端同步，看板无数据直接留空。",
  },
  {
    projectId: "p6",
    title: "饰品积木式出图 Skill 解耦链路",
    cover: {
      src: "/media/jewelry-skill-poster.webp",
      alt: "饰品积木式出图 Skill：产品保真底座与 P/O/L 风格积木解耦",
    },
    rawImage: true,
    badge: "MIT 开源 · 含 0:47 演示短片",
    nodes: [
      "3:4 白底提取（Python / Vision）",
      "产品保真底座 × P/O/L 积木",
      "五段提示词与 4 项红线",
      "批次留痕与 CI 单测",
    ],
    note: "取舍：先锁死饰品结构与真实比例再组合风格积木，只读安装包与本地业务工作区完全隔离。",
  },
  {
    projectId: "p1",
    title: "AI 中台、11 条工作流与自助工作台",
    cover: generatedAssets.projects.p1,
    badge: "概念示意图 · 非产品截图",
    nodes: [
      "Dify 私有化底座",
      "权限 / 多租户 / 测评体系",
      "11 条教育垂直工作流",
      "Vibe Coding 学情自助台",
    ],
    note: "取舍：不自研引擎，力气花在企业级缺口与测评回归上，并把高频学情导出封装成业务自助 Web 工具。",
  },
  {
    projectId: "p2",
    title: "英语命题 RAG 检索链路",
    cover: generatedAssets.projects.p2,
    badge: "概念示意图 · 非产品截图",
    nodes: ["Query 改写（方法框架）", "向量 + BM25 混合检索（方法框架）", "Rerank 重排（方法框架）", "按篇分块 → 模型生成"],
    note: "结果：选材与找题耗时缩短超 70%，来源可溯；这是检索问题，不是生成问题。",
  },
  {
    projectId: "p3",
    title: "小风 Agent 知识向量化与话术生成",
    cover: generatedAssets.projects.p3,
    badge: "概念示意图 · 非产品截图",
    nodes: ["产品介绍 / 话术文档向量化", "知识库召回", "Prompt + 业务对话逻辑", "一线营销策略建议"],
    note: "结果：新人培训周期 −60%；助手基于产品事实给建议，不止复述文档。",
  },
];

export default function Skills() {
  const { openModal } = useRail();
  const [index, setIndex] = useState(0);
  const slide = SLIDES[index];

  return (
    <Column id="skills" index="05" label="架构拆解" size="carousel" className="print:hidden">
      <Card
        bento
        interactive={false}
        className="flex w-full flex-col justify-between overflow-hidden p-0 stage:h-[520px] print:h-auto"
      >
        <div className="flex h-[56px] shrink-0 items-center justify-between px-5">
          <div className="flex items-center gap-2.5">
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-subtle ring-1 ring-line">
              <SpriteIcon name="icon-layers" className="h-4 w-4 text-ink" />
            </span>
            <span className="text-[14px] font-medium text-ink">架构与链路图解</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="mr-1 text-[11px] tabular-nums text-ink3">
              {String(index + 1).padStart(2, "0")} / {String(SLIDES.length).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={() => setIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length)}
              aria-label="上一张架构图"
              className="grid h-7 w-7 place-items-center rounded-lg text-ink2 transition-colors hover:bg-subtle hover:text-ink"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setIndex((prev) => (prev + 1) % SLIDES.length)}
              aria-label="下一张架构图"
              className="grid h-7 w-7 place-items-center rounded-lg text-ink2 transition-colors hover:bg-subtle hover:text-ink"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="relative h-[408px] w-full overflow-hidden border-y border-line bg-subtle">
          {SLIDES.map((s, i) => (
            <div
              key={s.projectId}
              aria-hidden={i !== index}
              className={`absolute inset-0 flex flex-col transition-opacity duration-500 ${
                i === index ? "opacity-100" : "pointer-events-none opacity-0"
              }`}
            >
              <div
                className={`relative h-[215px] w-full shrink-0 overflow-hidden ${
                  s.containImage
                    ? "bg-[#F8FAFC] p-1.5 [html[data-theme='dark']_&]:bg-[#E6ECF3]"
                    : ""
                }`}
              >
                <img
                  src={s.cover.src}
                  alt={s.cover.alt}
                  loading="eager"
                  className={`${s.rawImage ? "" : "plate "}h-full w-full ${
                    s.containImage
                      ? "object-contain [html[data-theme='dark']_&]:brightness-[0.94] [html[data-theme='dark']_&]:contrast-[1.03]"
                      : "object-cover"
                  }`}
                />
                <span className="absolute right-2.5 top-2.5 rounded-full bg-black/65 px-2 py-0.5 text-[10px] leading-4 text-white/85 backdrop-blur-sm">
                  {s.badge}
                </span>
              </div>

              <div className="flex h-[193px] flex-col justify-between bg-panel p-4">
                <div className="flex flex-wrap items-center gap-1.5">
                  {s.nodes.map((n, ni) => (
                    <Fragment key={n}>
                      {ni > 0 && <ArrowRight className="h-3 w-3 shrink-0 text-ink3" />}
                      <span className="rounded-full bg-subtle px-2.5 py-1 text-[11px] font-medium leading-none text-ink2 ring-1 ring-inset ring-line">
                        {n}
                      </span>
                    </Fragment>
                  ))}
                </div>
                <p className="line-clamp-2 text-[11px] leading-5 text-ink3">{s.note}</p>
              </div>
            </div>
          ))}

          <div className="absolute left-1/2 top-[182px] flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 backdrop-blur-sm">
            {SLIDES.map((s, i) => (
              <button
                key={s.projectId}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`第 ${i + 1} 张：${s.title}`}
                aria-current={i === index}
                className={`rounded-full transition-all duration-300 ${
                  i === index ? "h-2 w-2 bg-white" : "h-1.5 w-1.5 bg-white/40 hover:bg-white/70"
                }`}
              />
            ))}
          </div>
        </div>

        <div className="flex h-[56px] shrink-0 items-center justify-between px-5">
          <span className="truncate pr-3 text-[14px] font-medium text-ink">{slide.title}</span>
          <button
            type="button"
            onClick={() => openModal({ type: "project", id: slide.projectId })}
            className="shrink-0 text-[12px] font-medium text-ink2 transition-colors hover:text-ink"
          >
            展开完整问答 →
          </button>
        </div>
      </Card>
    </Column>
  );
}
