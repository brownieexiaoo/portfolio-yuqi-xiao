import type { CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import { SKILLS } from "../data/content";
import { profile, type Project } from "../data/profile";
import { useRail } from "./Rail";
import ProjectCard from "./ProjectCard";
import EnterpriseShowcase from "./EnterpriseShowcase";
import { Card, SpriteIcon } from "./Card";

const SPAN_WEIGHT = { sm: 9, md: 10, lg: 12 };
const ENTERPRISE_GROUP_SIZE = 3;
const ENTERPRISE_VIEWPORT_WIDTH = "calc(100vw - 144px)"; // Rail 两侧各 72px。
const ENTERPRISE_BASE_WIDTH = `min(${ENTERPRISE_VIEWPORT_WIDTH}, clamp(1010px, 80vw, 1270px))`;
const MARQUEE_TRACK = [...SKILLS, ...SKILLS];

function projectWeight(project: Project): number {
  return SPAN_WEIGHT[project.span ?? "md"];
}

function enterpriseTrackWidths(items: Project[]): string[] {
  const widths: string[] = [];
  for (let i = 0; i < items.length; i += ENTERPRISE_GROUP_SIZE) {
    const end = Math.min(i + ENTERPRISE_GROUP_SIZE, items.length);
    let weight = 0;
    for (let j = i; j < end; j++) weight += projectWeight(items[j]);

    // 平均权重决定整组宽度；尾组不因项目少而失去主图的空间。
    const scale = weight / ((end - i) * SPAN_WEIGHT.md);
    widths.push(scale === 1
      ? ENTERPRISE_BASE_WIDTH
      : `min(${ENTERPRISE_VIEWPORT_WIDTH}, calc(${ENTERPRISE_BASE_WIDTH} * ${scale}))`);
  }
  return widths;
}

function openSourceTrackWeights(items: Project[]): number[] {
  // 开源卡按数据顺序上下配对；每列取较宽卡的权重。
  const weights: number[] = [];
  for (let i = 0; i < items.length; i += 2) {
    const upper = projectWeight(items[i]);
    const lower = items[i + 1];
    weights.push(lower ? Math.max(upper, projectWeight(lower)) : upper);
  }
  return weights;
}

export function projectMinWidth(category: Project["category"], items: Project[]): string {
  if (category === "enterprise") {
    const widths = enterpriseTrackWidths(items);
    return widths.length > 1
      ? `calc(${widths.join(" + ")} + ${widths.length - 1}rem)`
      : widths[0] ?? ENTERPRISE_BASE_WIDTH;
  }

  const baseWidth = "clamp(600px, 46vw, 760px)";
  const weights = openSourceTrackWeights(items);
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
  const scale = totalWeight / SPAN_WEIGHT.md;
  if (scale <= 1 && weights.length <= 1) return baseWidth;
  return `max(${baseWidth}, calc(${baseWidth} * ${scale} + ${weights.length - 1}rem))`;
}

function Marquee() {
  const { openModal } = useRail();
  const totalSkills =
    profile.stacks.aigc.length +
    profile.stacks.vibe.length +
    profile.stacks.product.length;

  return (
    <Card
      as="button"
      onClick={() => openModal({ type: "skills" })}
      className="group relative flex min-w-0 flex-col items-end gap-1 overflow-hidden pt-2 print:hidden"
    >
      <span className="pointer-events-none z-10 mr-2.5 inline-flex items-center gap-1 rounded-full bg-panel px-2.5 py-0.5 text-[10px] font-medium leading-4 text-ink2 ring-1 ring-inset ring-line transition-colors group-hover:text-ink group-hover:ring-ink3">
        <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
        <span>能力全景 · {totalSkills} 项</span>
        <ArrowUpRight className="h-3 w-3 shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </span>

      <span className="marquee-mask flex w-full items-end overflow-hidden pb-3">
        <span className="flex w-max animate-marquee items-center gap-6 px-4 group-hover:[animation-play-state:paused]">
          {MARQUEE_TRACK.map((s, i) => (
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

export default function Projects({ category, items }: { category: Project["category"]; items: Project[] }) {
  const isOpenSource = category === "opensource";
  if (items.length === 0) return isOpenSource ? <Marquee /> : null;

  if (!isOpenSource) {
    const widths = enterpriseTrackWidths(items);
    return (
      <>
        <div
          className="hidden min-w-0 gap-4 stage:grid stage:min-h-0 stage:flex-1 stage:grid-cols-[var(--project-tracks)] stage:grid-rows-1"
          style={{ "--project-tracks": widths.join(" ") } as CSSProperties}
        >
          {widths.map((_, index) => {
            const start = index * ENTERPRISE_GROUP_SIZE;
            const projects = items.slice(start, start + ENTERPRISE_GROUP_SIZE);
            return <EnterpriseShowcase key={projects[0].id} projects={projects} />;
          })}
        </div>
        <div className="grid min-w-0 grid-cols-1 gap-4 stage:hidden">
          {items.map((project) => <ProjectCard key={project.id} project={project} />)}
        </div>
      </>
    );
  }

  const weights = openSourceTrackWeights(items);
  const columns = weights.map((weight) => `minmax(0, ${weight}fr)`).join(" ");
  return (
    <div
      className="grid min-w-0 grid-cols-1 gap-4 stage:min-h-0 stage:flex-1 stage:grid-cols-[var(--project-tracks)] stage:grid-rows-1"
      style={{ "--project-tracks": columns } as CSSProperties}
    >
      {weights.map((_, column) => {
        const [first, second] = items.slice(column * 2, column * 2 + 2);
        return (
          <div key={first.id} className="flex min-w-0 flex-col gap-4 stage:gap-3">
            <div className="stage:min-h-0 stage:flex-1">
              <ProjectCard project={first} variant={second ? "wide" : "feature"} />
            </div>
            {column === 0 && <Marquee />}
            {second && (
              <div className="stage:min-h-0 stage:flex-1">
                <ProjectCard project={second} variant="wide" />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
