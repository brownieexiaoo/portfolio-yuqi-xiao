import { useId, useState } from "react";
import { ArrowUpRight, Check, ChevronRight } from "lucide-react";
import type { Project } from "../data/profile";
import { Card } from "./Card";
import { getProjectCover, HoverVideoMedia, VideoStatusPill } from "./ProjectCard";
import { useRail } from "./Rail";

function ShowcaseFeature({ project, wide }: { project: Project; wide: boolean }) {
  const { modal, openModal } = useRail();
  const [hovering, setHovering] = useState(false);
  const titleId = useId();
  const actionId = useId();
  const { imageCover, video } = project;
  const concept = !imageCover && !video ? getProjectCover(project) : null;
  const image = imageCover ?? concept;
  const badge = imageCover?.badge ?? (concept ? "概念示意图 · 非产品截图" : undefined);
  const domain = project.domain ?? project.tags?.[0];
  const result = project.results?.[0];

  return (
    <Card
      className={`group grid h-full min-h-0 min-w-0 gap-4 p-4 motion-reduce:transition-none ${
        video || image
          ? wide
            ? "grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"
            : "grid-rows-[minmax(0,1fr)_auto]"
          : ""
      }`}
    >
      {(video || image) && (
        <div className="grid min-h-0 min-w-0 place-items-center overflow-hidden rounded-2xl bg-subtle [container-type:size]">
          <div className="relative aspect-video w-[min(100%,calc(100cqh*16/9))] overflow-hidden">
            {video ? (
              <HoverVideoMedia
                posterSrc={imageCover?.src ?? video.poster}
                posterAlt={imageCover?.alt ?? project.name}
                video={video}
                hovering={hovering && !modal}
                toneForDark={project.id === "p1"}
                renderOverlay={(isPlaying) => (
                  <VideoStatusPill
                    isPlaying={isPlaying}
                    idleLabel={video.duration ? `${video.duration} 演示` : "观看演示"}
                    duration={video.duration}
                    className="absolute bottom-3 right-3"
                  />
                )}
              />
            ) : image && (
              <img
                src={image.src}
                alt={image.alt}
                className={`absolute inset-0 h-full w-full object-contain ${concept ? "plate" : ""}`}
              />
            )}
            {badge && (
              <span className="absolute bottom-3 left-3 rounded-full bg-black/75 px-2.5 py-0.5 text-[11px] leading-4 text-white/90">
                {badge}
              </span>
            )}
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-col justify-center gap-3 px-1 pb-1">
        <div>
          <p className="flex flex-wrap items-center gap-x-2 text-xs leading-5 text-ink2">
            {!video && !image && domain && <span>{domain} · </span>}
            <span>{project.role}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{project.period}</span>
          </p>
          <h3 id={titleId} className="mt-1 text-balance text-[clamp(20px,2.15vw,30px)] font-semibold leading-tight text-ink">
            {project.name}
          </h3>
          <p className="mt-2 line-clamp-3 text-sm leading-5 text-ink2">{project.summary}</p>
        </div>
        {!video && !image && result && (
          <p className="border-l-2 border-accent pl-3 text-sm leading-5 text-ink2">{result}</p>
        )}
        <button
          type="button"
          aria-labelledby={`${actionId} ${titleId}`}
          onMouseEnter={video ? () => setHovering(true) : undefined}
          onMouseLeave={video ? () => setHovering(false) : undefined}
          onClick={() => openModal({ type: "project", id: project.id })}
          className="inline-flex min-h-11 w-fit items-center gap-2 rounded-full bg-subtle px-3.5 text-sm font-medium text-ink ring-1 ring-inset ring-line after:absolute after:inset-0 after:rounded-card hover:ring-accent motion-safe:transition-colors"
        >
          <span id={actionId}>查看项目详情</span>
          <ArrowUpRight aria-hidden="true" className="h-4 w-4 text-accent" />
        </button>
      </div>
    </Card>
  );
}

export default function EnterpriseShowcase({ projects }: { projects: Project[] }) {
  const [selectedId, setSelectedId] = useState(projects[0].id);
  const panelId = useId();
  const wide = projects.length === 1;
  const selected = projects.find((project) => project.id === selectedId) ?? projects[0];

  return (
    <div className={`grid min-h-0 min-w-0 gap-4 ${wide ? "" : "grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"}`}>
      <div id={panelId} className="min-h-0 min-w-0">
        <ShowcaseFeature key={selected.id} project={selected} wide={wide} />
      </div>
      {!wide && (
        <Card as="div" interactive={false} className="min-w-0 self-center p-3">
          <ul aria-label="企业项目" className="space-y-2">
            {projects.map((project) => {
              const active = project.id === selected.id;
              const domain = project.domain ?? project.tags?.[0];
              const result = project.results?.[0];
              return (
                <li key={project.id}>
                  <button
                    type="button"
                    aria-controls={panelId}
                    aria-pressed={active}
                    onClick={() => setSelectedId(project.id)}
                    className={`grid min-h-11 w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-xl border border-transparent px-4 py-4 text-left compact:py-3 motion-safe:transition-colors ${
                      active
                        ? "border-l-accent bg-[color-mix(in_srgb,var(--accent)_9%,var(--bg-panel))]"
                        : "hover:bg-subtle"
                    }`}
                  >
                    <span className="block min-w-0">
                      {domain && <span className="block text-xs leading-4 text-ink2">{domain}</span>}
                      <span className="mt-1 line-clamp-2 text-[clamp(15px,1.25vw,19px)] font-semibold leading-snug text-ink">{project.name}</span>
                      {result && <span className="mt-2 line-clamp-2 text-balance text-[13px] leading-5 text-ink2">{result}</span>}
                    </span>
                    {active ? (
                      <Check aria-hidden="true" className="h-4 w-4 text-accent" />
                    ) : (
                      <ChevronRight aria-hidden="true" className="h-4 w-4 text-ink2" />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </Card>
      )}
    </div>
  );
}
