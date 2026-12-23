import type { CSSProperties } from "react";
import type { Project } from "../data/profile";
import ProjectCard from "./ProjectCard";
import EnterpriseShowcase from "./EnterpriseShowcase";

const SPAN_WEIGHT = { sm: 9, md: 10, lg: 12 };
const ENTERPRISE_GROUP_SIZE = 3;
const ENTERPRISE_VIEWPORT_WIDTH = "calc(100vw - 144px)"; // Rail 两侧各 72px。
const ENTERPRISE_BASE_WIDTH = `min(${ENTERPRISE_VIEWPORT_WIDTH}, clamp(1010px, 80vw, 1270px))`;
const OPENSOURCE_SHOWCASE_SIZE = 4;
const OPENSOURCE_SHOWCASE_WIDTH = `min(${ENTERPRISE_VIEWPORT_WIDTH}, clamp(1040px, 82vw, 1280px))`;
const OPENSOURCE_EXTRA_COL_WIDTH = "clamp(540px, 42vw, 660px)";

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

function openSourceExtraTrackWidths(extraItems: Project[]): string[] {
  return openSourceTrackWeights(extraItems).map((weight) => {
    const scale = weight / SPAN_WEIGHT.md;
    return scale === 1
      ? OPENSOURCE_EXTRA_COL_WIDTH
      : `calc(${OPENSOURCE_EXTRA_COL_WIDTH} * ${scale})`;
  });
}

export function projectMinWidth(category: Project["category"], items: Project[]): string {
  if (category === "enterprise") {
    const widths = enterpriseTrackWidths(items);
    return widths.length > 1
      ? `calc(${widths.join(" + ")} + ${widths.length - 1}rem)`
      : widths[0] ?? ENTERPRISE_BASE_WIDTH;
  }

  if (items.length >= 3) {
    const extraWidths = openSourceExtraTrackWidths(items.slice(OPENSOURCE_SHOWCASE_SIZE));
    if (extraWidths.length === 0) return OPENSOURCE_SHOWCASE_WIDTH;
    return `calc(${OPENSOURCE_SHOWCASE_WIDTH} + ${extraWidths.join(" + ")} + ${extraWidths.length}rem)`;
  }

  const baseWidth = "clamp(600px, 46vw, 760px)";
  const weights = openSourceTrackWeights(items);
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
  const scale = totalWeight / SPAN_WEIGHT.md;
  if (scale <= 1 && weights.length <= 1) return baseWidth;
  return `max(${baseWidth}, calc(${baseWidth} * ${scale} + ${weights.length - 1}rem))`;
}

export default function Projects({ category, items }: { category: Project["category"]; items: Project[] }) {
  const isOpenSource = category === "opensource";
  if (items.length === 0) return null;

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

  if (items.length >= 3) {
    const featured = items[0];
    const secondary = items[1];
    const compactItems = items.slice(2, OPENSOURCE_SHOWCASE_SIZE);
    const extraItems = items.slice(OPENSOURCE_SHOWCASE_SIZE);
    const extraWidths = openSourceExtraTrackWidths(extraItems);

    const showcaseGroup = (
      <div className="grid min-w-0 grid-cols-1 gap-4 stage:min-h-0 stage:flex-1 stage:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)]">
        <div className="min-h-0 min-w-0">
          <ProjectCard project={featured} variant="showcase" />
        </div>
        <div className="grid min-h-0 min-w-0 grid-cols-1 gap-4 stage:grid-rows-[minmax(0,1.12fr)_minmax(0,0.88fr)]">
          <div className="min-h-0 min-w-0">
            <ProjectCard project={secondary} variant="wide" />
          </div>
          <div
            className={`grid min-h-0 min-w-0 grid-cols-1 gap-4 ${
              compactItems.length > 1 ? "stage:grid-cols-2" : "stage:grid-cols-1"
            }`}
          >
            {compactItems.map((project) => (
              <div key={project.id} className="compact-card-container min-h-0 min-w-0">
                <ProjectCard project={project} variant="compact" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );

    if (extraWidths.length === 0) {
      return showcaseGroup;
    }

    const tracks = [OPENSOURCE_SHOWCASE_WIDTH, ...extraWidths];
    return (
      <div
        className="grid min-w-0 grid-cols-1 gap-4 stage:min-h-0 stage:flex-1 stage:grid-cols-[var(--project-tracks)] stage:grid-rows-1"
        style={{ "--project-tracks": tracks.join(" ") } as CSSProperties}
      >
        {showcaseGroup}
        {extraWidths.map((_, column) => {
          const [first, second] = extraItems.slice(column * 2, column * 2 + 2);
          return (
            <div key={first.id} className="flex min-h-0 min-w-0 flex-col gap-4">
              <div className="stage:min-h-0 stage:flex-1">
                <ProjectCard project={first} variant={second ? "wide" : "feature"} />
              </div>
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
          <div key={first.id} className="flex min-w-0 flex-col gap-4">
            <div className="stage:min-h-0 stage:flex-1">
              <ProjectCard project={first} variant={second ? "wide" : "feature"} />
            </div>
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
