import { useId, useState } from "react";
import { ArrowUpRight } from "lucide-react";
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
      bento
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
          className="inline-flex min-h-11 w-fit items-center gap-2 rounded-full bg-subtle px-3.5 text-sm font-medium text-ink ring-1 ring-inset ring-line after:absolute after:inset-0 after:rounded-bento hover:ring-accent motion-safe:transition-colors"
        >
          <span id={actionId}>查看项目详情</span>
          <ArrowUpRight aria-hidden="true" className="h-4 w-4 text-accent" />
        </button>
      </div>
    </Card>
  );
}

function EnterpriseSecondaryCard({ project }: { project: Project }) {
  const { openModal } = useRail();
  const domain = project.domain ?? project.tags?.[0];
  const concept = getProjectCover(project);
  const results = project.results?.slice(0, 2) ?? [];

  return (
    <Card
      as="button"
      bento
      onClick={() => openModal({ type: "project", id: project.id })}
      className="group relative flex h-full min-h-0 min-w-0 flex-col justify-between gap-3 overflow-hidden p-5 text-left compact:p-4"
    >
      {concept && (
        <img
          src={concept.src}
          alt=""
          aria-hidden="true"
          className="plate pointer-events-none absolute -bottom-4 -right-4 h-36 w-48 object-contain opacity-[0.1] transition-opacity duration-300 group-hover:opacity-[0.15]"
        />
      )}

      <span className="relative z-10 flex items-center justify-between gap-3">
        <span className="flex min-w-0 items-center gap-1.5 text-xs leading-4 text-ink2">
          {domain && (
            <>
              <span className="truncate font-medium text-ink2">{domain}</span>
              <span aria-hidden="true">·</span>
            </>
          )}
          <span className="shrink-0 tabular-nums">{project.period}</span>
        </span>
        <ArrowUpRight
          aria-hidden="true"
          className="h-4 w-4 shrink-0 text-ink3 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
        />
      </span>

      <span className="relative z-10 block min-w-0">
        <span className="block text-balance text-[17px] font-semibold leading-snug text-ink stage:text-[18px]">
          {project.name}
        </span>
        <span className="mt-2 block line-clamp-3 text-[13px] leading-5 text-ink2 compact:line-clamp-2">
          {project.summary}
        </span>
      </span>

      {results.length > 0 && (
        <span className="relative z-10 flex flex-wrap gap-2">
          {results.map((result) => (
            <span
              key={result}
              className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-subtle px-2.5 py-1 text-[11px] font-medium leading-4 text-ink ring-1 ring-inset ring-line"
            >
              <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
              <span className="truncate">{result}</span>
            </span>
          ))}
        </span>
      )}
    </Card>
  );
}

export default function EnterpriseShowcase({ projects }: { projects: Project[] }) {
  const [featured, ...secondary] = projects;
  const wide = projects.length === 1;

  return (
    <div
      className={`grid min-h-0 min-w-0 gap-4 ${
        wide ? "" : "grid-cols-[minmax(0,1.42fr)_minmax(0,1fr)]"
      }`}
    >
      <div className="min-h-0 min-w-0">
        <ShowcaseFeature project={featured} wide={wide} />
      </div>
      {!wide && (
        <div
          className={`grid min-h-0 min-w-0 gap-4 ${
            secondary.length === 1 ? "grid-rows-1" : "grid-rows-2"
          }`}
        >
          {secondary.map((project) => (
            <EnterpriseSecondaryCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
