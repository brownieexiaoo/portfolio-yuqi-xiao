import type { CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import { SKILLS } from "../data/content";
import { profile, type Project } from "../data/profile";
import { useRail } from "./Rail";
import ProjectCard from "./ProjectCard";
import { Card, SpriteIcon } from "./Card";

const SPAN_WEIGHT = { sm: 9, md: 10, lg: 12 };
const MARQUEE_TRACK = [...SKILLS, ...SKILLS];

function projectWeight(project: Project): number {
  return SPAN_WEIGHT[project.span ?? "md"];
}

function trackWeights(category: Project["category"], items: Project[]): number[] {
  if (category === "enterprise") return items.map(projectWeight);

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
  const isOpenSource = category === "opensource";
  const baseWidth = isOpenSource ? "clamp(600px, 46vw, 760px)" : "clamp(1010px, 80vw, 1270px)";
  const baseTracks = isOpenSource ? 1 : 3;
  const weights = trackWeights(category, items);
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
  const scale = totalWeight / (baseTracks * SPAN_WEIGHT.md);
  if (scale <= 1 && weights.length <= baseTracks) return baseWidth;

  // gap-4 = 1rem，先从基准宽度扣掉间隙再按轨道权重放大。
  return `max(${baseWidth}, calc((${baseWidth} - ${baseTracks - 1}rem) * ${scale} + ${weights.length - 1}rem))`;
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

  const weights = trackWeights(category, items);
  const columns = weights.map((weight) => `minmax(0, ${weight}fr)`).join(" ");
  return (
    <div
      className="grid min-w-0 grid-cols-1 gap-4 stage:min-h-0 stage:flex-1 stage:grid-cols-[var(--project-tracks)] stage:grid-rows-1"
      style={{ "--project-tracks": columns } as CSSProperties}
    >
      {isOpenSource
        ? weights.map((_, column) => {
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
          })
        : items.map((project) => <ProjectCard key={project.id} project={project} />)}
    </div>
  );
}
