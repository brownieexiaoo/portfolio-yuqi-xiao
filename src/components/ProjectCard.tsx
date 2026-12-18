import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowUpRight, Play } from "lucide-react";
import type { Project } from "./Projects";
import type { ProjectVideo } from "../data/profile";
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

/** 副卡的定稿成果胶囊与主卡领域标签：只放已验证数字 / 事实，避免 01..06 序号与板块序号冲突。 */
const HIGHLIGHT: Record<string, string> = {
  p3: "培训周期 −60%",
  p4: "AI Coding 自助台",
};
const DOMAIN_TAG: Record<string, string> = {
  "omni-mem": "开源记忆",
  p1: "AI 中台",
  p2: "教育 AI",
  p3: "知识库 Agent",
  p6: "开源 Skill",
};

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
function HoverVideoMedia({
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
      <div className="relative h-full w-full transition-transform duration-500 group-hover:scale-[1.04]">
        {posterSrc && (
          <img
            src={posterSrc}
            alt={posterAlt}
            loading="eager"
            className={`h-full w-full object-cover ${darkToneClass}`}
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
            className={`print:hidden pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${darkToneClass} ${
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

function VideoStatusPill({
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
      className={`inline-flex items-center gap-1.5 rounded-full bg-black/75 px-2.5 py-0.5 text-[10px] font-medium leading-4 text-white/95 ring-1 ring-white/20 backdrop-blur-md transition-colors ${className}`}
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

export type ProjectCardVariant = "tall" | "wide" | "wideTall" | "medium" | "compact";

export default function ProjectCard({
  project,
  variant = "tall",
}: {
  project: Project;
  variant?: ProjectCardVariant;
}) {
  const { modal, openModal } = useRail();
  const [hovering, setHovering] = useState(false);
  const cover = project.cover ? coverMap[project.cover] : null;
  const open = () => openModal({ type: "project", id: project.id });
  const isCardHovered = hovering && !modal;

  if (variant === "compact") {
    return (
      <Card
        onClick={open}
        className="group relative flex w-full flex-col justify-between gap-3 overflow-hidden p-4 stage:h-[188px] print:h-auto"
      >
        {cover && (
          <img
            src={cover.src}
            alt=""
            aria-hidden
            loading="eager"
            className="plate pointer-events-none absolute -bottom-3 -right-3 hidden h-24 w-24 object-cover opacity-[0.12] stage:block"
          />
        )}

        <div className="relative flex items-center justify-between gap-2">
          <span className="truncate text-[11px] leading-4 text-ink3">
            {project.period} · {project.role}
          </span>
          <span className="shrink-0 rounded-full bg-subtle px-2 py-0.5 text-[10px] font-medium leading-4 text-ink2 ring-1 ring-inset ring-line">
            {HIGHLIGHT[project.id] ?? project.results[0]}
          </span>
        </div>

        <div className="relative">
          <h3 className="line-clamp-2 text-[16px] font-medium leading-5 text-ink">{project.name}</h3>
          <p className="mt-1 line-clamp-2 text-[12px] leading-5 text-ink2">{project.summary}</p>
          <p className="mt-1.5 text-[11px] leading-4 text-ink3 transition-colors group-hover:text-ink">
            点击查看决策追问 →
          </p>
        </div>
      </Card>
    );
  }

  if (variant === "medium") {
    return (
      <Card
        onClick={open}
        className="group flex w-full flex-col justify-between gap-3.5 overflow-hidden p-5 stage:h-[391px] print:h-auto"
      >
        <div className="relative h-[146px] w-full shrink-0 overflow-hidden rounded-2xl bg-subtle">
          {cover && (
            <img
              src={cover.src}
              alt={cover.alt}
              loading="eager"
              className="plate h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
            />
          )}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/10"
          />
          <span className="absolute left-2.5 top-2.5 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-medium leading-4 text-white/85 backdrop-blur-sm">
            {DOMAIN_TAG[project.id] ?? project.tags[0]} · {project.period}
          </span>
          <span className="absolute bottom-2.5 left-2.5 max-w-[calc(100%-20px)] truncate rounded-full bg-black/55 px-2.5 py-0.5 text-[10px] leading-4 text-white/70 backdrop-blur-sm">
            概念示意图 · 非产品截图
          </span>
          <span className="absolute right-2.5 top-2.5 grid h-7 w-7 place-items-center rounded-full bg-black/55 backdrop-blur-sm">
            <ArrowUpRight className="h-3.5 w-3.5 text-white/70 transition-colors group-hover:text-white" />
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-[12px] leading-4 text-ink2">{project.role}</p>
          <h3 className="mt-1 line-clamp-1 text-[17px] font-medium leading-6 text-ink">
            {project.name}
          </h3>
          <p className="mt-1.5 line-clamp-3 text-[12.5px] leading-5 text-ink2">
            {project.summary}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-line pt-2.5">
          <span className="inline-flex min-w-0 items-center gap-1.5 truncate rounded-full bg-subtle px-2.5 py-0.5 text-[11px] font-medium leading-4 text-ink2 ring-1 ring-inset ring-line">
            <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
            <span className="truncate">{HIGHLIGHT[project.id] ?? project.results[0]}</span>
          </span>
          <span className="shrink-0 text-[11px] leading-4 text-ink3 transition-colors group-hover:text-ink">
            点击查看决策追问 →
          </span>
        </div>
      </Card>
    );
  }

  if (variant === "wideTall") {
    const previewSrc = project.imageCover?.src ?? project.video?.poster;
    const previewAlt = project.imageCover?.alt ?? project.name;
    const hasLiveDemo = Boolean(project.links && project.links.length > 1);

    return (
      <div
        onMouseEnter={project.video ? () => setHovering(true) : undefined}
        onMouseLeave={project.video ? () => setHovering(false) : undefined}
        className="w-full stage:h-[252px] print:h-auto"
      >
        <Card
          onClick={open}
          className="group flex h-full w-full flex-col gap-4 p-5 stage:flex-row stage:items-center stage:justify-between stage:gap-5 print:h-auto"
        >
          <div className="flex min-w-0 flex-1 flex-col justify-between gap-2.5 stage:h-full">
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <p className="text-[11px] leading-4 text-ink3">
                  {project.period} · {project.role}
                </p>
                {project.category === "opensource" && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-subtle px-2 py-0.5 text-[10px] font-medium leading-4 text-ink2 ring-1 ring-inset ring-line">
                    <span aria-hidden className="h-1 w-1 rounded-full bg-accent" />
                    {project.badge ?? "MIT 开源"}
                  </span>
                )}
              </div>
              <h3 className="mt-1.5 line-clamp-2 text-[17px] font-medium leading-[23px] text-ink">
                {project.name}
              </h3>
              <p className="mt-1.5 line-clamp-3 text-[12px] leading-[19px] text-ink2">
                {project.summary}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <p className="text-[11px] leading-4 text-ink3 transition-colors group-hover:text-ink">
                {project.video
                  ? project.video.duration
                    ? `点击观看 ${project.video.duration} 演示与详情 →`
                    : "点击观看演示与详情 →"
                  : "点击查看项目详情 →"}
              </p>
              {hasLiveDemo && (
                <span className="inline-flex items-center gap-1 rounded-full bg-subtle px-2 py-0.5 text-[10px] font-medium leading-4 text-ink2 ring-1 ring-inset ring-line">
                  <span aria-hidden className="h-1 w-1 rounded-full bg-accent" />
                  含在线体验看板
                </span>
              )}
            </div>
          </div>

          <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-2xl bg-subtle ring-1 ring-inset ring-line stage:aspect-auto stage:h-[188px] stage:w-[264px]">
            {project.video ? (
              <HoverVideoMedia
                posterSrc={previewSrc}
                posterAlt={previewAlt}
                video={project.video}
                hovering={isCardHovered}
                toneForDark={project.id === "omni-mem"}
                renderOverlay={(isPlaying) => (
                  <>
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-black/10"
                    />
                    <span
                      aria-hidden
                      className={`pointer-events-none absolute left-1/2 top-1/2 grid h-10 w-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-black/60 text-white ring-1 ring-white/25 backdrop-blur-md transition-all duration-300 ${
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
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                )}
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-black/10"
                />
              </>
            )}
          </div>
        </Card>
      </div>
    );
  }

  if (variant === "wide") {
    const previewSrc = project.imageCover?.src ?? project.video?.poster;
    const previewAlt = project.imageCover?.alt ?? project.name;
    const hasLiveDemo = Boolean(project.links && project.links.length > 1);

    return (
      <div
        onMouseEnter={project.video ? () => setHovering(true) : undefined}
        onMouseLeave={project.video ? () => setHovering(false) : undefined}
        className="w-full stage:h-[188px] print:h-auto"
      >
        <Card
          onClick={open}
          className="group flex h-full w-full flex-col gap-4 p-5 stage:flex-row stage:items-center stage:justify-between stage:gap-5 print:h-auto"
        >
          <div className="flex min-w-0 flex-1 flex-col justify-between gap-2.5 stage:h-full">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-[11px] leading-4 text-ink3">
                  {project.period} · {project.role}
                </p>
                {project.category === "opensource" && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-subtle px-2 py-0.5 text-[10px] font-medium leading-4 text-ink2 ring-1 ring-inset ring-line">
                    <span aria-hidden className="h-1 w-1 rounded-full bg-accent" />
                    {project.badge ?? "MIT 开源"}
                  </span>
                )}
              </div>
              <h3 className="mt-1 text-balance text-[17px] font-medium leading-6 text-ink stage:truncate">
                {project.name}
              </h3>
              <p className="mt-1 line-clamp-2 text-[12px] leading-5 text-ink2">
                {project.summary}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] leading-4 text-ink3 transition-colors group-hover:text-ink">
                {project.video
                  ? project.video.duration
                    ? `点击观看 ${project.video.duration} 演示与架构 →`
                    : "点击观看演示与架构 →"
                  : "点击查看项目详情 →"}
              </p>
              {hasLiveDemo && (
                <span className="inline-flex items-center gap-1 rounded-full bg-subtle px-2 py-0.5 text-[10px] font-medium leading-4 text-ink2 ring-1 ring-inset ring-line">
                  <span aria-hidden className="h-1 w-1 rounded-full bg-accent" />
                  含在线体验看板
                </span>
              )}
            </div>
          </div>

          <div className="relative h-[148px] w-full shrink-0 overflow-hidden rounded-2xl bg-subtle ring-1 ring-inset ring-line stage:h-full stage:w-[236px]">
            {project.video ? (
              <HoverVideoMedia
                posterSrc={previewSrc}
                posterAlt={previewAlt}
                video={project.video}
                hovering={isCardHovered}
                toneForDark={project.id === "omni-mem"}
                renderOverlay={(isPlaying) => (
                  <>
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-black/10"
                    />
                    <span
                      aria-hidden
                      className={`pointer-events-none absolute left-1/2 top-1/2 grid h-10 w-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-black/60 text-white ring-1 ring-white/25 backdrop-blur-md transition-all duration-300 ${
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
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                )}
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-black/10"
                />
              </>
            )}
          </div>
        </Card>
      </div>
    );
  }

  const tallPreviewSrc = project.imageCover?.src ?? project.video?.poster;
  const tallPreviewAlt = project.imageCover?.alt ?? project.name;
  const isBlueprintCover = project.id === "p1";

  return (
    <div
      onMouseEnter={project.video ? () => setHovering(true) : undefined}
      onMouseLeave={project.video ? () => setHovering(false) : undefined}
      className="w-full stage:h-[520px] print:h-auto"
    >
      <Card
        onClick={open}
        className="group flex h-full w-full flex-col justify-between gap-4 overflow-hidden p-5 print:h-auto"
      >
        <div
          className={`relative h-[210px] w-full shrink-0 overflow-hidden rounded-2xl bg-subtle ${
            project.imageCover || project.video ? "ring-1 ring-inset ring-line" : ""
          }`}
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
                  <span className="absolute left-2.5 top-2.5 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-medium leading-4 text-white/90 ring-1 ring-white/15 backdrop-blur-md">
                    {DOMAIN_TAG[project.id] ?? project.tags[0]} · {project.period}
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
                  <span className="absolute right-2.5 top-2.5 grid h-7 w-7 place-items-center rounded-full bg-black/65 ring-1 ring-white/15 backdrop-blur-md">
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
                  className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04] ${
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
                  className="plate h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
              ) : null}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/10"
              />
              <span className="absolute left-2.5 top-2.5 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-medium leading-4 text-white/85 backdrop-blur-sm">
                {DOMAIN_TAG[project.id] ?? project.tags[0]} · {project.period}
              </span>
              <span className="absolute bottom-2.5 left-2.5 max-w-[calc(100%-20px)] truncate rounded-full bg-black/55 px-2.5 py-0.5 text-[10px] leading-4 text-white/70 backdrop-blur-sm">
                {project.imageCover ? project.imageCover.badge : "概念示意图 · 非产品截图"}
              </span>
              <span className="absolute right-2.5 top-2.5 grid h-7 w-7 place-items-center rounded-full bg-black/55 backdrop-blur-sm">
                <ArrowUpRight className="h-3.5 w-3.5 text-white/70 transition-colors group-hover:text-white" />
              </span>
            </>
          )}
        </div>

        <div>
          <p className="text-[12px] leading-4 text-ink2">{project.role}</p>
          <h3 className="mt-1 text-balance text-[18px] font-medium leading-6 text-ink">{project.name}</h3>
          <p className="mt-2 line-clamp-3 text-[13px] leading-5 text-ink2">{project.summary}</p>
        </div>

        <div className="rounded-xl bg-subtle p-3 ring-1 ring-inset ring-line">
          <p className="line-clamp-1 text-[11px] leading-4 text-ink3">Q · {project.decisions[0].q}</p>
          <p className="mt-1 line-clamp-2 text-[12px] leading-5 text-ink2">A · {project.decisions[0].a}</p>
          <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-0.5 border-t border-line pt-2">
            {project.results.slice(0, 2).map((r) => (
              <li key={r} className="flex items-start gap-1.5 text-[11px] leading-4 text-ink3">
                <span aria-hidden className="mt-[6px] h-[3px] w-[3px] shrink-0 rounded-full bg-accent" />
                {r}
              </li>
            ))}
          </ul>
        </div>
      </Card>
    </div>
  );
}
