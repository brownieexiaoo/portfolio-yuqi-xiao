import { ArrowUpRight } from "lucide-react";
import { profile, type Project } from "../data/profile";
import { Column, useRail } from "./Rail";
import ProjectCard from "./ProjectCard";
import { Card, SpriteIcon } from "./Card";

export type { Project };

/** 跑马灯词条：与 profile.stacks 同一套能力口径，不新增技能。 */
const SKILLS: Array<{ icon: string; label: string }> = [
  { icon: "brand-gpt", label: "Prompt 工程" },
  { icon: "brand-claude", label: "RAG 工程" },
  { icon: "icon-workflow", label: "Dify 工作流编排" },
  { icon: "icon-layers", label: "Agent Skill 封装" },
  { icon: "brand-gemini", label: "上下文管理" },
  { icon: "brand-qwen", label: "工具调用 / MCP" },
  { icon: "icon-database-search", label: "Codex / Antigravity" },
  { icon: "icon-plug", label: "MVP 快速搭建" },
  { icon: "brand-python", label: "Python 数据分析" },
  { icon: "brand-figma", label: "Axure / Figma" },
  { icon: "brand-postman", label: "Postman / Apifox" },
  { icon: "brand-apifox", label: "格式化约束输出" },
  { icon: "icon-terminal", label: "Token 成本监控" },
  { icon: "icon-badge-check", label: "输出质量评估" },
];

function Marquee() {
  const { openModal } = useRail();
  const track = [...SKILLS, ...SKILLS];
  const totalSkills =
    profile.stacks.aigc.length +
    profile.stacks.vibe.length +
    profile.stacks.product.length;

  return (
    <Card
      as="button"
      onClick={() => openModal({ type: "skills" })}
      className="group relative flex h-[112px] w-full items-center overflow-hidden p-0 print:hidden"
    >
      <span className="pointer-events-none absolute right-2.5 top-2 z-10 inline-flex items-center gap-1 rounded-full bg-panel px-2.5 py-0.5 text-[10px] font-medium leading-4 text-ink2 ring-1 ring-inset ring-line transition-colors group-hover:text-ink group-hover:ring-ink3">
        <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
        <span>能力全景 · {totalSkills} 项</span>
        <ArrowUpRight className="h-3 w-3 shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </span>

      <span className="marquee-mask flex h-full w-full items-end overflow-hidden pb-3">
        <span className="flex w-max animate-marquee items-center gap-6 px-4 group-hover:[animation-play-state:paused]">
          {track.map((s, i) => (
            <span
              key={`${s.label}-${i}`}
              className="flex w-[84px] shrink-0 flex-col items-center gap-1.5"
              aria-hidden={i >= SKILLS.length}
            >
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-subtle ring-1 ring-line transition-colors group-hover:ring-ink3">
                <SpriteIcon name={s.icon} className="h-[18px] w-[18px] text-ink" />
              </span>
              <span className="whitespace-nowrap text-[12px] font-medium leading-4 text-ink2 transition-colors group-hover:text-ink">
                {s.label}
              </span>
            </span>
          ))}
        </span>
      </span>
    </Card>
  );
}

export default function Projects() {
  const byId = new Map(profile.projects.map((p) => [p.id, p]));
  const omniMem = byId.get("omni-mem");
  const p6 = byId.get("p6");
  const p1 = byId.get("p1");
  const p2 = byId.get("p2");
  const p3 = byId.get("p3");

  return (
    <>
      <Column id="opensource" index="03" label="个人开源" size="opensource">
        <div className="flex flex-col gap-4 stage:h-[520px] print:h-auto">
          {omniMem && <ProjectCard project={omniMem} variant="wide" />}
          <Marquee />
          {p6 && <ProjectCard project={p6} variant="wide" />}
        </div>
      </Column>

      <Column id="projects" index="04" label="企业实战" size="enterprise">
        <div className="grid grid-cols-1 gap-4 stage:h-[520px] stage:grid-cols-[350px_350px_350px] print:h-auto print:grid-cols-1">
          <div className="stage:h-[520px] print:h-auto">
            {p1 && <ProjectCard project={p1} variant="tall" />}
          </div>

          <div className="stage:h-[520px] print:h-auto">
            {p2 && <ProjectCard project={p2} variant="tall" />}
          </div>

          <div className="stage:h-[520px] print:h-auto">
            {p3 && <ProjectCard project={p3} variant="tall" />}
          </div>
        </div>
      </Column>
    </>
  );
}
