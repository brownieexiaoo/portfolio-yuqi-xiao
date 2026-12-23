import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowUpRight, Play } from "lucide-react";
import type { Project, ProjectVideo } from "../data/profile";
import { generatedAssets } from "../data/generatedAssets";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { Card } from "./Card";
import { useRail } from "./Rail";

type ProjectCover = (typeof generatedAssets.projects)[keyof typeof generatedAssets.projects];

const coverMap: Record<string, ProjectCover | null> = {
  infra: generatedAssets.projects.p1,
  edu: generatedAssets.projects.p2,
  assistant: generatedAssets.projects.p3,
  report: generatedAssets.projects.p4,
};

export function getProjectCover(project: Project): ProjectCover | null {
  return project.cover ? coverMap[project.cover] : null;
}

/** Only enable hover video previews on desktop fine-pointer devices. */
function useFineHover(): boolean {
  const [fineHover, setFineHover] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(hover: hover) and (pointer: fine)").matches
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    setFineHover(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setFineHover(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return fineHover;
}

/**
 * Clean static poster with lazy-mounted muted hover video preview.
 * Mounts `<video>` only after the first desktop hover so initial page load stays fast.
 */
export function HoverVideoMedia({
  posterSrc,
  posterAlt,
  video,
  hovering,
  toneForDark = false,
  renderOverlay,
}: {
  posterSrc?: string;
  posterAlt: string;
  video: ProjectVideo;
  hovering: boolean;
  toneForDark?: boolean;
  renderOverlay?: (isPlaying: boolean) => ReactNode;
}) {
  const reducedMotion = useReducedMotion();
  const fineHover = useFineHover();
  const canHoverPlay = !reducedMotion && fineHover;

  const [activated, setActivated] = useState(false);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const hoveringRef = useRef(hovering);
  const canHoverPlayRef = useRef(canHoverPlay);
  hoveringRef.current = hovering;
  canHoverPlayRef.current = canHoverPlay;

  useEffect(() => {
    if (hovering && canHoverPlay) {
      setActivated(true);
    }
  }, [hovering, canHoverPlay]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;

    if (hovering && canHoverPlay) {
      el.muted = true;
      if (el.readyState >= 2) {
        setReady(true);
      }
      const playPromise = el.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {});
      }
    } else {
      el.pause();
      setPlaying(false);
    }
  }, [hovering, canHoverPlay, activated]);

  const handleCanPlay = () => {
    setReady(true);
    const el = videoRef.current;
    if (el && hoveringRef.current && canHoverPlayRef.current) {
      el.muted = true;
      const playPromise = el.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {});
      }
    }
  };

  const showVideo = canHoverPlay && hovering && ready;
  const isPlaying = showVideo && playing;
  const darkToneClass = toneForDark
    ? "[html[data-theme='dark']_&]:brightness-[0.9] [html[data-theme='dark']_&]:contrast-[1.04]"
    : "";

  return (
    <>
      <div className="absolute inset-0 transition-transform duration-500 group-hover:scale-[1.04] stage:group-hover:scale-100">
        {posterSrc && (
          <img
            src={posterSrc}
            alt={posterAlt}
            loading="eager"
            className={`h-full w-full object-cover stage:object-contain ${darkToneClass}`}
          />
        )}
        {activated && (
          <video
            ref={videoRef}
            muted
            loop
            playsInline
            preload="auto"
            src={video.src}
            aria-hidden="true"
            onCanPlay={handleCanPlay}
            onLoadedData={handleCanPlay}
            onPlaying={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            className={`print:hidden pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-300 stage:object-contain ${darkToneClass} ${
              showVideo ? "opacity-100" : "opacity-0"
            }`}
          />
        )}
      </div>
      {toneForDark && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 hidden bg-black/[0.06] [html[data-theme='dark']_&]:block"
        />
      )}
      {renderOverlay?.(isPlaying)}
    </>
  );
}

export function VideoStatusPill({
  isPlaying,
  idleLabel,
  duration,
  className = "",
}: {
  isPlaying: boolean;
  idleLabel: string;
  duration?: string;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full bg-black/75 px-2.5 py-0.5 text-[10px] font-medium leading-4 text-white/95 ring-1 ring-white/20 backdrop-blur-md transition-colors print:hidden ${className}`}
    >
      {isPlaying ? (
        <>
          <span aria-hidden className="relative flex h-2 w-2 shrink-0">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
          </span>
          <span className="tabular-nums">{duration ? `预览中 · ${duration}` : "预览中"}</span>
        </>
      ) : (
        <>
          <Play className="h-2.5 w-2.5 shrink-0 fill-current" />
          <span className="tabular-nums">{idleLabel}</span>
        </>
      )}
    </span>
  );
}

const DARK_TONE_PROJECT_IDS = new Set(["omni-mem", "newgang", "sealmark"]);

export type ProjectCardVariant = "tall" | "wide" | "feature" | "showcase" | "compact";

export default function ProjectCard({
  project,
  variant = "tall",
}: {
  project: Project;
  variant?: ProjectCardVariant;
}) {
  const { modal, openModal } = useRail();
  const [hovering, setHovering] = useState(false);
  const cover = getProjectCover(project);
  const open = () => openModal({ type: "project", id: project.id });
  const isCardHovered = hovering && !modal;
  const toneForDark = DARK_TONE_PROJECT_IDS.has(project.id);

  if (variant === "showcase") {
    const previewSrc = project.imageCover?.src ?? project.video?.poster ?? cover?.src;
    const previewAlt = project.imageCover?.alt ?? project.name;
    const hasPreview = Boolean(previewSrc || project.video);
    const hasLiveDemo = project.links?.some((link) => link.type === "demo");
    const mediaBadge = hasLiveDemo
      ? `${project.badge ?? "MIT 开源"} · 含在线体验看板`
      : (project.badge ?? project.imageCover?.badge ?? "MIT 开源");
    const ctaLabel = project.architectureImage ? "查看演示与架构" : "查看项目详情";
    const featuredTags = (project.tags ?? [])
      .filter((tag) => tag !== project.badge && tag !== "MIT 开源")
      .slice(0, 2);

    return (
      <div
        onMouseEnter={project.video ? () => setHovering(true) : undefined}
        onMouseLeave={project.video ? () => setHovering(false) : undefined}
        className="min-w-0 stage:h-full print:!h-auto"
      >
        <Card
          bento
          onClick={open}
          className="group flex h-full min-h-0 w-full flex-col justify-between gap-4 p-5 compact:gap-2.5 compact:p-4 print:!h-auto"
        >
          {hasPreview && (
            <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-2xl bg-subtle ring-1 ring-inset ring-line">
              {project.video ? (
                <HoverVideoMedia
                  posterSrc={previewSrc}
                  posterAlt={previewAlt}
                  video={project.video}
                  hovering={isCardHovered}
                  toneForDark={toneForDark}
                  renderOverlay={(isPlaying) => (
                    <>
                      <div
                        aria-hidden
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent"
                      />
                      <span
                        aria-hidden
                        className={`pointer-events-none absolute left-1/2 top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-black/60 text-white ring-1 ring-white/25 backdrop-blur-md transition-all duration-300 print:hidden ${
                          isPlaying
                            ? "scale-95 opacity-0"
                            : "opacity-0 group-hover:scale-105 group-hover:opacity-100"
                        }`}
                      >
                        <Play className="ml-0.5 h-4 w-4 fill-current" />
                      </span>
                      <span className="absolute bottom-2.5 left-2.5 inline-flex max-w-[calc(100%-7.5rem)] items-center gap-1.5 rounded-full bg-black/75 px-2.5 py-0.5 text-[10px] font-medium leading-4 text-white/95 ring-1 ring-white/20 backdrop-blur-md">
                        <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                        <span className="truncate">{mediaBadge}</span>
                      </span>
                      <VideoStatusPill
                        isPlaying={isPlaying}
                        idleLabel={project.video!.duration ? `${project.video!.duration} 演示` : "观看演示"}
                        duration={project.video!.duration}
                        className="absolute bottom-2.5 right-2.5"
                      />
                    </>
                  )}
                />
              ) : (
                <>
                  {previewSrc && (
                    <img
                      src={previewSrc}
                      alt={previewAlt}
                      loading="eager"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04] stage:object-contain stage:group-hover:scale-100"
                    />
                  )}
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent"
                  />
                  <span className="absolute bottom-2.5 left-2.5 inline-flex max-w-[calc(100%-1.5rem)] items-center gap-1.5 rounded-full bg-black/75 px-2.5 py-0.5 text-[10px] font-medium leading-4 text-white/95 ring-1 ring-white/20 backdrop-blur-md">
                    <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                    <span className="truncate">{mediaBadge}</span>
                  </span>
                </>
              )}
            </div>
          )}

          <div className="min-w-0">
            <p className="truncate text-[12px] leading-4 text-ink3 tabular-nums">
              {project.period} · {project.role}
            </p>
            <h3 className="mt-1.5 text-balance text-[20px] font-semibold leading-snug text-ink stage:text-[22px]">
              {project.name}
            </h3>
            <p className="mt-2 line-clamp-3 text-[13px] leading-5 text-ink2 compact:mt-1.5 compact:leading-[18px]">
              {project.summary}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-subtle px-3.5 py-2 text-[12.5px] font-medium leading-4 text-ink ring-1 ring-inset ring-line transition-colors group-hover:ring-accent compact:py-1.5 print:hidden">
              <span>{ctaLabel}</span>
              <ArrowUpRight
                aria-hidden="true"
                className="h-3.5 w-3.5 text-accent transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </span>

            {featuredTags.length > 0 ? (
              <div className="flex flex-wrap items-center gap-1.5">
                {featuredTags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center rounded-full bg-subtle px-2.5 py-1 text-[11px] font-medium leading-4 text-ink2 ring-1 ring-inset ring-line"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            ) : hasLiveDemo ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-subtle px-2.5 py-1 text-[11px] font-medium leading-4 text-ink2 ring-1 ring-inset ring-line">
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-accent" />
                含在线体验看板
              </span>
            ) : null}
          </div>
        </Card>
      </div>
    );
  }

  if (variant === "compact") {
    const previewSrc = project.imageCover?.src ?? project.video?.poster ?? cover?.src;
    const previewAlt = project.imageCover?.alt ?? project.name;
    const hasPreview = Boolean(previewSrc || project.video);

    return (
      <div
        onMouseEnter={project.video ? () => setHovering(true) : undefined}
        onMouseLeave={project.video ? () => setHovering(false) : undefined}
        className="min-w-0 stage:h-full print:!h-auto"
      >
        <Card
          bento
          onClick={open}
          className="group flex h-full min-h-0 w-full flex-col justify-between gap-2.5 p-4 compact:gap-2 compact:p-3.5 print:!h-auto"
        >
          <div className="flex min-w-0 items-center gap-3.5 compact:gap-2.5">
            {hasPreview && (
              <div className="compact-card-thumb relative aspect-video w-[116px] shrink-0 overflow-hidden rounded-xl bg-subtle ring-1 ring-inset ring-line stage:w-[126px] compact:w-[108px]">
                {project.video ? (
                  <HoverVideoMedia
                    posterSrc={previewSrc}
                    posterAlt={previewAlt}
                    video={project.video}
                    hovering={isCardHovered}
                    toneForDark={toneForDark}
                    renderOverlay={(isPlaying) => (
                      <>
                        <div
                          aria-hidden
                          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent"
                        />
                        <span
                          aria-hidden
                          className="pointer-events-none absolute bottom-1.5 right-1.5 grid h-5 w-5 place-items-center rounded-full bg-black/75 text-white/95 ring-1 ring-white/20 backdrop-blur-sm print:hidden"
                        >
                          {isPlaying ? (
                            <span className="relative flex h-2 w-2">
                              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
                              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
                            </span>
                          ) : (
                            <Play className="ml-0.5 h-2.5 w-2.5 fill-current" />
                          )}
                        </span>
                      </>
                    )}
                  />
                ) : (
                  previewSrc && (
                    <img
                      src={previewSrc}
                      alt={previewAlt}
                      loading="eager"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04] stage:object-contain stage:group-hover:scale-100"
                    />
                  )
                )}
              </div>
            )}

            <div className="min-w-0 flex-1">
              <div className="flex min-w-0 items-center gap-1.5 text-[10px] leading-4 text-ink3">
                <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                <span className="shrink-0 font-medium text-ink2">{project.badge ?? "MIT 开源"}</span>
                <span aria-hidden className="shrink-0">·</span>
                <span className="min-w-0 truncate tabular-nums">{project.period}</span>
              </div>
              <h3 className="mt-1 line-clamp-2 text-[15px] font-semibold leading-snug text-ink">
                {project.name}
              </h3>
            </div>
          </div>

          <p className="line-clamp-2 text-[12px] leading-[18px] text-ink2">
            {project.summary}
          </p>

          <div className="flex items-center justify-between gap-2 text-[11px] leading-4 text-ink3 transition-colors group-hover:text-ink print:hidden">
            <span className="truncate">
              {project.video ? "点击观看演示 →" : "点击查看项目详情 →"}
            </span>
            <ArrowUpRight
              size={13}
              aria-hidden="true"
              className="shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
            />
          </div>
        </Card>
      </div>
    );
  }

  if (variant !== "tall") {
    const feature = variant === "feature";
    const previewSrc = project.imageCover?.src ?? project.video?.poster ?? cover?.src;
    const previewAlt = project.imageCover?.alt ?? project.name;
    const hasPreview = Boolean(previewSrc || project.video);
    const hasLiveDemo = project.links?.some((link) => link.type === "demo");
    const demoLabel = project.architectureImage ? "演示与架构" : "演示";
    const split = hasPreview && !feature;
    const featureWidth = "stage:w-[min(100%,calc(55cqh*16/9))] stage:self-center";

    return (
      <div
        onMouseEnter={project.video ? () => setHovering(true) : undefined}
        onMouseLeave={project.video ? () => setHovering(false) : undefined}
        className="min-w-0 stage:h-full print:!h-auto"
      >
        <Card
          bento
          onClick={open}
          className={`group flex w-full flex-col gap-4 p-5 stage:h-full stage:justify-center stage:p-5 stage:[container-type:size] compact:gap-3 compact:p-4 print:!flex print:!h-auto ${
            split ? "stage:flex-row stage:items-center" : ""
          }`}
        >
          <div className={`flex min-w-0 flex-1 flex-col justify-between gap-3 stage:justify-start stage:gap-2.5 compact:gap-2 ${
            split ? "" : "stage:flex-none"
          } ${feature && hasPreview ? featureWidth : ""}`}>
            <div className="min-w-0">
              <div className="flex min-w-0 items-center gap-2">
                {project.category === "opensource" && (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-subtle px-2 py-0.5 text-[10px] font-medium leading-4 text-ink2 ring-1 ring-inset ring-line">
                    <span aria-hidden className="h-1 w-1 rounded-full bg-accent" />
                    {project.badge ?? "个人开源"}
                  </span>
                )}
                <p className="min-w-0 truncate text-[11px] leading-4 text-ink3 tabular-nums">
                  {project.period} · {project.role}
                </p>
              </div>
              <h3 className="mt-2 text-balance text-[18px] font-semibold leading-snug text-ink stage:text-[19px]">
                {project.name}
              </h3>
              <p className={`mt-1.5 line-clamp-3 text-[12.5px] leading-[19px] text-ink2 stage:text-[13px] stage:leading-5 compact:leading-[18px] ${feature ? "stage:[@media(min-height:820px)]:line-clamp-4 stage:text-sm" : ""}`}>
                {project.summary}
              </p>
            </div>
            <div className={`flex flex-wrap items-center justify-between gap-2 stage:justify-start compact:gap-y-1${!hasLiveDemo ? " print:hidden" : ""}`}>
              <p className="inline-flex items-center gap-1 text-[11.5px] font-medium leading-4 text-ink3 transition-colors group-hover:text-ink print:hidden">
                <span>
                  {project.video
                    ? project.video.duration
                      ? `点击观看 ${project.video.duration} ${demoLabel} →`
                      : `点击观看${demoLabel} →`
                    : "点击查看项目详情 →"}
                </span>
              </p>
              {hasLiveDemo && (
                <span className="inline-flex items-center gap-1 rounded-full bg-subtle px-2 py-0.5 text-[10px] font-medium leading-4 text-ink2 ring-1 ring-inset ring-line">
                  <span aria-hidden className="h-1 w-1 rounded-full bg-accent" />
                  含在线体验看板
                </span>
              )}
            </div>
          </div>

          {hasPreview && <div className={`relative aspect-video min-w-0 shrink-0 overflow-hidden rounded-2xl bg-subtle ring-1 ring-inset ring-line ${
            feature ? `stage:order-first ${featureWidth}` : "stage:w-[min(47%,calc(100cqh*16/9))]"
          }`}>
            {project.video ? (
              <HoverVideoMedia
                posterSrc={previewSrc}
                posterAlt={previewAlt}
                video={project.video}
                hovering={isCardHovered}
                toneForDark={toneForDark}
                renderOverlay={(isPlaying) => (
                  <>
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-black/10"
                    />
                    <span
                      aria-hidden
                      className={`pointer-events-none absolute left-1/2 top-1/2 grid h-10 w-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-black/60 text-white ring-1 ring-white/25 backdrop-blur-md transition-all duration-300 print:hidden ${
                        isPlaying
                          ? "scale-95 opacity-0"
                          : "opacity-0 group-hover:scale-105 group-hover:opacity-100"
                      }`}
                    >
                      <Play className="ml-0.5 h-4 w-4 fill-current" />
                    </span>
                    <VideoStatusPill
                      isPlaying={isPlaying}
                      idleLabel={project.video!.duration ? `${project.video!.duration} 演示` : "观看演示"}
                      duration={project.video!.duration}
                      className="absolute bottom-2 right-2"
                    />
                  </>
                )}
              />
            ) : (
              <>
                {previewSrc && (
                  <img
                    src={previewSrc}
                    alt={previewAlt}
                    loading="eager"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04] stage:object-contain stage:group-hover:scale-100"
                  />
                )}
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-black/10"
                />
              </>
            )}
          </div>}
        </Card>
      </div>
    );
  }

  const hasPreview = Boolean(project.imageCover || project.video || cover);
  const domain = project.domain ?? project.tags?.[0];
  const previewLabel = `${domain ?? project.role} · ${project.period}`;
  const tallPreviewSrc = project.imageCover?.src ?? project.video?.poster;
  const tallPreviewAlt = project.imageCover?.alt ?? project.name;
  const isBlueprintCover = project.id === "p1";
  const firstDecision = project.decisions?.[0];

  return (
    <div
      onMouseEnter={project.video ? () => setHovering(true) : undefined}
      onMouseLeave={project.video ? () => setHovering(false) : undefined}
      className="min-w-0"
    >
      <Card onClick={open} className="group flex w-full flex-col gap-4 p-5">
        {hasPreview && <div
          className={`relative aspect-[3/2] w-full shrink-0 overflow-hidden rounded-2xl bg-subtle ${project.imageCover || project.video ? "ring-1 ring-inset ring-line" : ""}`}
        >
          {project.video ? (
            <HoverVideoMedia
              posterSrc={tallPreviewSrc}
              posterAlt={tallPreviewAlt}
              video={project.video}
              hovering={isCardHovered}
              toneForDark={isBlueprintCover}
              renderOverlay={(isPlaying) => (
                <>
                  <div
                    aria-hidden
                    className={`pointer-events-none absolute inset-0 ${
                      isBlueprintCover
                        ? "bg-gradient-to-t from-black/30 via-transparent to-black/15"
                        : "bg-gradient-to-t from-black/50 via-transparent to-black/10"
                    }`}
                  />
                  <span className="absolute left-2.5 top-2.5 max-w-[calc(100%-3.5rem)] rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-medium leading-4 text-white/90 ring-1 ring-white/15 backdrop-blur-md">
                    {previewLabel}
                  </span>
                  <VideoStatusPill
                    isPlaying={isPlaying}
                    idleLabel={
                      isBlueprintCover
                        ? project.video!.duration
                          ? `11 条工作流 · ${project.video!.duration}`
                          : "11 条工作流"
                        : project.video!.duration
                          ? `${project.video!.duration} 演示`
                          : "观看演示"
                    }
                    duration={project.video!.duration}
                    className="absolute bottom-2.5 right-2.5"
                  />
                  <span className="absolute right-2.5 top-2.5 grid h-7 w-7 place-items-center rounded-full bg-black/65 ring-1 ring-white/15 backdrop-blur-md print:hidden">
                    <ArrowUpRight className="h-3.5 w-3.5 text-white/80 transition-colors group-hover:text-white" />
                  </span>
                </>
              )}
            />
          ) : (
            <>
              {project.imageCover ? (
                <img
                  src={project.imageCover.src}
                  alt={project.imageCover.alt}
                  loading="eager"
                  className={`absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04] ${
                    isBlueprintCover
                      ? "[html[data-theme='dark']_&]:brightness-[0.9] [html[data-theme='dark']_&]:contrast-[1.04]"
                      : ""
                  }`}
                />
              ) : cover ? (
                <img
                  src={cover.src}
                  alt={cover.alt}
                  loading="eager"
                  className="plate absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
              ) : null}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/10"
              />
              <span className="absolute left-2.5 top-2.5 max-w-[calc(100%-3.5rem)] rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-medium leading-4 text-white/85 backdrop-blur-sm">
                {previewLabel}
              </span>
              <span className="absolute bottom-2.5 left-2.5 max-w-[calc(100%-20px)] truncate rounded-full bg-black/55 px-2.5 py-0.5 text-[10px] leading-4 text-white/70 backdrop-blur-sm">
                {project.imageCover ? project.imageCover.badge : "概念示意图 · 非产品截图"}
              </span>
              <span className="absolute right-2.5 top-2.5 grid h-7 w-7 place-items-center rounded-full bg-black/55 backdrop-blur-sm print:hidden">
                <ArrowUpRight className="h-3.5 w-3.5 text-white/70 transition-colors group-hover:text-white" />
              </span>
            </>
          )}
        </div>}

        <div>
          <p className="text-[12px] leading-4 text-ink2">
            {project.role}
            {!hasPreview && <> · {domain && domain !== project.role && `${domain} · `}{project.period}</>}
          </p>
          <h3 className="mt-1 text-balance text-[18px] font-medium leading-6 text-ink">{project.name}</h3>
          <p className="mt-2 line-clamp-3 text-[13px] leading-5 text-ink2">{project.summary}</p>
        </div>

        {(firstDecision || !!project.results?.length) && (
          <div className="rounded-xl bg-subtle p-3 ring-1 ring-inset ring-line">
            {firstDecision && (
              <>
                <p className="line-clamp-1 text-[11px] leading-4 text-ink3">Q · {firstDecision.q}</p>
                <p className="mt-1 line-clamp-2 text-[12px] leading-5 text-ink2">A · {firstDecision.a}</p>
              </>
            )}
            {!!project.results?.length && (
              <ul className={`flex flex-wrap gap-x-3 gap-y-0.5 ${firstDecision ? "mt-2 border-t border-line pt-2" : ""}`}>
                {project.results.slice(0, 2).map((r) => (
                  <li key={r} className="flex items-start gap-1.5 text-[11px] leading-4 text-ink3">
                    <span aria-hidden className="mt-[6px] h-[3px] w-[3px] shrink-0 rounded-full bg-accent" />
                    {r}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}
