import { profile, type Project } from "../data/profile";
import { Column } from "./Rail";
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
  const track = [...SKILLS, ...SKILLS];

  return (
    <Card
      interactive={false}
      className="print:hidden marquee-mask relative flex h-[113px] w-full items-center overflow-hidden p-0"
    >
      <div className="flex w-max animate-marquee items-center gap-6 px-4 hover:[animation-play-state:paused]">
        {track.map((s, i) => (
          <div
            key={`${s.label}-${i}`}
            className="flex w-[84px] shrink-0 flex-col items-center gap-1.5"
            aria-hidden={i >= SKILLS.length}
          >
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-subtle ring-1 ring-line">
              <SpriteIcon name={s.icon} className="h-5 w-5 text-ink" />
            </span>
            <span className="whitespace-nowrap text-[12px] font-medium text-ink2">{s.label}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}

export default function Projects() {
  const [p1, p2, p3, p4, p6] = profile.projects;

  return (
    <Column id="projects" index="03" label="项目作品" size="work">
      <div className="grid grid-cols-1 gap-4 stage:h-[520px] stage:grid-cols-[350px_615px_350px] print:h-auto print:grid-cols-1">
        <div className="stage:h-[520px] print:h-auto">
          <ProjectCard project={p1} variant="tall" />
        </div>

        <div className="flex h-full flex-col gap-4">
          <ProjectCard project={p6} variant="wide" />

          <Marquee />

          <div className="grid grid-cols-1 gap-[15px] stage:h-[188px] stage:grid-cols-2 print:h-auto">
            <ProjectCard project={p4} variant="compact" />
            <ProjectCard project={p3} variant="compact" />
          </div>
        </div>

        <div className="stage:h-[520px] print:h-auto">
          <ProjectCard project={p2} variant="tall" />
        </div>
      </div>
    </Column>
  );
}
