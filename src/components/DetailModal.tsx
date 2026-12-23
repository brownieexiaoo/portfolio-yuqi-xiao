import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, X, ZoomIn } from "lucide-react";
import { profile, type Project, type ProjectArchitectureImage } from "../data/profile";
import { generatedAssets } from "../data/generatedAssets";
import { Card, SpriteIcon, Tag } from "./Card";
import { useRail } from "./Rail";

type Method = (typeof profile.methods)[number];

const coverMap: Record<string, { src: string; alt: string }> = {
  infra: generatedAssets.projects.p1,
  edu: generatedAssets.projects.p2,
  assistant: generatedAssets.projects.p3,
  report: generatedAssets.projects.p4,
};

const stepClass =
  "flex items-center gap-1.5 rounded-full bg-subtle px-3.5 py-2 text-[12px] font-medium text-ink2 ring-1 ring-inset ring-line transition-colors hover:text-ink";

const tabStopSelector = "a[href], button, input, select, textarea, video[controls], [tabindex]";

function StepBar({ children }: { children: ReactNode }) {
  return (
    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
      {children}
    </div>
  );
}

function ProjectPanel({
  project,
  index,
  onOpen,
  onZoom,
}: {
  project: Project;
  index: number;
  onOpen: (id: string) => void;
  onZoom: (image: ProjectArchitectureImage) => void;
}) {
  const cover = project.cover ? coverMap[project.cover] : null;

  const total = profile.projects.length;
  const prev = profile.projects[(index - 1 + total) % total];
  const next = profile.projects[(index + 1) % total];

  return (
    <>
      <div className="flex items-baseline gap-2.5 pr-10">
        <span className="text-[12px] font-medium text-accent">
          {project.category === "opensource" ? project.badge ?? "个人开源" : "企业实战"}
        </span>
        <span className="text-[12px] text-ink3">{project.period}</span>
      </div>

      <h2 className="mt-2 text-balance text-[20px] font-medium leading-7 text-ink">{project.name}</h2>

      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
        <p className="text-[12px] text-ink3">{project.role}</p>
        {project.links && project.links.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {project.links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-subtle px-2.5 py-1 text-[11px] font-medium text-ink ring-1 ring-inset ring-line transition-colors hover:bg-panelHover"
              >
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-accent" />
                {link.label}
                <ArrowUpRight size={12} className="text-ink2" />
              </a>
            ))}
          </div>
        )}
      </div>

      <div className="mt-4">
        {project.video ? (
          <div className="print:hidden">
            <div className="aspect-video w-full overflow-hidden rounded-xl bg-black ring-1 ring-inset ring-line">
              <video
                key={project.video.src}
                controls
                playsInline
                preload="metadata"
                poster={project.video.poster}
                src={project.video.src}
                className="h-full w-full object-contain"
              />
            </div>
            <p className="mt-2 flex items-center justify-between gap-3 text-[11px] leading-4 text-ink3">
              <span>{project.video.note}</span>
              {project.video.duration && (
                <span className="shrink-0 tabular-nums">{project.video.duration}</span>
              )}
            </p>
          </div>
        ) : project.imageCover ? (
          <figure className="relative overflow-hidden rounded-xl">
            <img
              src={project.imageCover.src}
              alt={project.imageCover.alt}
              className="h-[180px] w-full rounded-xl object-cover"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 rounded-xl bg-gradient-to-t from-black/50 via-transparent to-transparent"
            />
            <figcaption className="absolute bottom-2 left-2 rounded-md bg-black/60 px-2 py-0.5 text-[10px] leading-4 text-white/80 backdrop-blur-sm">
              {project.imageCover.badge}
            </figcaption>
          </figure>
        ) : cover ? (
          <figure className="relative">
            <img
              src={cover.src}
              alt={cover.alt}
              className="plate h-[180px] w-full rounded-xl object-cover"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 rounded-xl bg-gradient-to-t from-panel via-panel/25 to-transparent"
            />
            <figcaption className="absolute bottom-2 left-2 rounded-md bg-void/70 px-1.5 py-0.5 text-[10px] leading-4 text-ink3">
              概念示意图 · 非产品截图
            </figcaption>
          </figure>
        ) : null}
      </div>

      <p className="mt-4 text-[14px] leading-7 text-ink2">{project.summary}</p>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {project.tags?.map((t) => (
          <Tag key={t}>{t}</Tag>
        ))}
      </div>

      {project.workflowGroups && project.workflowGroups.length > 0 && (
        <div className="mt-5 border-t border-line pt-4">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-[12px] font-medium text-ink2">11 条教育垂直 Dify 工作流</p>
            <span className="text-[11px] text-ink3">已脱敏 · 4 大业务模块</span>
          </div>
          <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {project.workflowGroups.map((group) => (
              <div
                key={group.code}
                className="rounded-xl bg-subtle p-3 ring-1 ring-inset ring-line"
              >
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-medium tabular-nums text-accent">
                    {group.code}
                  </span>
                  <p className="text-[12px] font-medium text-ink">{group.title}</p>
                </div>
                <ul className="mt-2 space-y-1.5">
                  {group.items.map((item) => (
                    <li key={item.name} className="text-[11px] leading-4">
                      <p className="font-medium text-ink2">{item.name}</p>
                      <p className="mt-0.5 text-ink3">{item.detail}</p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {!!project.results?.length && (
        <div className="mt-5">
          <p className="text-[12px] font-medium text-ink2">结果</p>
          <ul className="mt-2 space-y-1.5">
            {project.results.map((r) => (
              <li key={r} className="flex items-start gap-2 text-[13px] leading-5 text-ink2">
                <span
                  aria-hidden
                  className="mt-[8px] h-[4px] w-[4px] shrink-0 rounded-full bg-accent"
                />
                {r}
              </li>
            ))}
          </ul>
        </div>
      )}

      {project.architectureImage && (
        <div className="mt-5 border-t border-line pt-4">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-[12px] font-medium text-ink2">架构图解</p>
            <span className="print:hidden inline-flex items-center gap-1 text-[11px] text-ink3">
              <ZoomIn size={11} />
              点击查看大图
            </span>
          </div>
          <figure className="mt-2.5">
            <button
              type="button"
              onClick={() => onZoom(project.architectureImage!)}
              aria-label={`点击查看大图：${project.architectureImage.alt}`}
              className="group relative block w-full cursor-zoom-in overflow-hidden rounded-2xl bg-[#F8FAFC] p-2 text-left ring-1 ring-inset ring-line transition-shadow duration-200 hover:ring-ink3/40 [html[data-theme='dark']_&]:bg-[#E6ECF3]"
            >
              <img
                src={project.architectureImage.src}
                alt={project.architectureImage.alt}
                className="max-h-[320px] w-full rounded-xl object-contain transition-transform duration-300 group-hover:scale-[1.01] [html[data-theme='dark']_&]:brightness-[0.96] [html[data-theme='dark']_&]:contrast-[1.02]"
              />
              <span
                aria-hidden
                className="print:hidden pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-medium leading-none text-white/90 opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100"
              >
                <ZoomIn size={11} />
                查看大图
              </span>
            </button>
            {project.architectureImage.caption && (
              <figcaption className="mt-2 text-[11px] leading-5 text-ink3">
                {project.architectureImage.caption}
              </figcaption>
            )}
          </figure>
        </div>
      )}

      {!!project.decisions?.length && (
        <div className="mt-5 border-t border-line pt-4">
          <p className="text-[12px] font-medium text-ink2">产品决策</p>
          <div className="mt-2.5 space-y-3">
            {project.decisions.map((d) => (
              <div key={d.q}>
                <p className="text-[12px] leading-4 text-ink3">Q · {d.q}</p>
                <p className="mt-1 text-[13px] leading-6 text-ink2">{d.a}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <StepBar>
        <button type="button" className={stepClass} onClick={() => onOpen(prev.id)}>
          <ArrowLeft size={13} />
          上一项项目
        </button>
        <button type="button" className={stepClass} onClick={() => onOpen(next.id)}>
          下一项项目
          <ArrowRight size={13} />
        </button>
      </StepBar>
    </>
  );
}

function MethodPanel({
  method,
  index,
  onOpen,
}: {
  method: Method;
  index: number;
  onOpen: (id: string) => void;
}) {
  const total = profile.methods.length;
  const prev = profile.methods[(index - 1 + total) % total];
  const next = profile.methods[(index + 1) % total];

  return (
    <>
      <div className="flex items-center gap-2 pr-10">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-subtle px-2.5 py-1 text-[11px] font-medium text-ink2 ring-1 ring-inset ring-line">
          <span aria-hidden className="h-1 w-1 rounded-full bg-accent" />
          方法框架 · 面试可展开追问
        </span>
        <span className="text-[12px] text-ink3">{method.num}</span>
      </div>

      <h2 className="mt-3 text-[20px] font-medium leading-7 text-ink">{method.name}</h2>
      <p className="mt-1 text-[14px] leading-6 text-ink2">{method.claim}</p>

      {method.frameworkNote && (
        <p className="mt-3 rounded-lg bg-subtle px-3 py-2 text-[11px] leading-5 text-ink3">
          {method.frameworkNote}
        </p>
      )}

      <div className="mt-5 grid grid-cols-[0.9fr_1.1fr_1.4fr] gap-x-3 border-b border-line pb-2 text-[11px] text-ink3">
        <span>层级</span>
        <span>关注指标</span>
        <span>{method.evidenceHeading || "项目实证"}</span>
      </div>
      <div className="divide-y divide-line">
        {method.layers.map((l) => (
          <div key={l.layer} className="grid grid-cols-[0.9fr_1.1fr_1.4fr] gap-x-3 py-2.5">
            <p className="text-[12px] font-medium leading-5 text-ink">{l.layer}</p>
            <p className="text-[12px] leading-5 text-ink2">{l.watch}</p>
            <p className="text-[12px] leading-5 text-ink3">{l.evidence}</p>
          </div>
        ))}
      </div>

      {method.loop && (
        <div className="mt-4 rounded-xl bg-subtle p-3.5">
          <p className="text-[11px] font-medium text-ink3">闭环</p>
          <p className="mt-1 text-[12px] leading-5 text-ink2">{method.loop}</p>
        </div>
      )}

      <StepBar>
        <button type="button" className={stepClass} onClick={() => onOpen(prev.id)}>
          <ArrowLeft size={13} />
          {prev.num} · 上一篇
        </button>
        <button type="button" className={stepClass} onClick={() => onOpen(next.id)}>
          {next.num} · 下一篇
          <ArrowRight size={13} />
        </button>
      </StepBar>
    </>
  );
}

const SKILL_ICON_MAP: Record<string, string> = {
  "Prompt 工程": "brand-gpt",
  "RAG 工程": "brand-claude",
  "Dify 工作流编排": "icon-workflow",
  "Agent Skill 封装": "icon-layers",
  "上下文管理": "brand-gemini",
  "工具调用 / MCP": "brand-qwen",
  "格式化约束输出": "brand-apifox",
  "Token 成本监控": "icon-terminal",
  "输出质量评估": "icon-badge-check",
  "Codex / Antigravity": "icon-database-search",
  "MVP 快速搭建": "icon-plug",
  "Axure / Figma": "brand-figma",
  "Python 数据分析": "brand-python",
  "Postman / Apifox": "brand-postman",
};

type SkillGroup = {
  code: string;
  title: string;
  items: readonly string[];
  refs?: ReadonlyArray<{ id: string; label: string }>;
};

function SkillsPanel({
  onOpenProject,
  onNavigate,
}: {
  onOpenProject: (id: string) => void;
  onNavigate: (sectionId: "opensource" | "projects") => void;
}) {
  const groups: SkillGroup[] = [
    {
      code: "01",
      title: "AIGC 与 Agent 落地",
      items: profile.stacks.aigc,
      refs: [
        { id: "omni-mem", label: "omni-mem" },
        { id: "p1", label: "AI 中台" },
        { id: "p2", label: "英语 RAG 命题" },
      ],
    },
    {
      code: "02",
      title: "Vibe Coding 与多 Agent 协同",
      items: profile.stacks.vibe,
      refs: [
        { id: "omni-mem", label: "omni-mem" },
        { id: "newgang", label: "新岗" },
        { id: "sealmark", label: "SealMark" },
        { id: "p1", label: "学情自助工作台" },
      ],
    },
    {
      code: "03",
      title: "产品方法与工具",
      items: profile.stacks.product,
    },
  ];

  const total = groups.reduce((sum, group) => sum + group.items.length, 0);

  return (
    <>
      <div className="flex items-center gap-2 pr-10">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-subtle px-2.5 py-1 text-[11px] font-medium text-ink2 ring-1 ring-inset ring-line">
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-accent" />
          核心能力全景 · 3 组 {total} 项
        </span>
      </div>

      <h2 className="mt-3 text-[20px] font-medium leading-7 text-ink">
        AI 产品与工程协作能力栈
      </h2>
      <p className="mt-1 text-[13px] leading-6 text-ink2">
        按实际落地场景归类，与简历及项目实证保持同一口径
      </p>

      <div className="mt-5">
        {groups.map((group) => (
          <section
            key={group.code}
            className="border-t border-line py-4 first:pt-4 last:pb-0"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex items-baseline gap-2">
                <span className="text-[11px] font-medium tabular-nums text-accent">
                  {group.code}
                </span>
                <h3 className="text-[13px] font-medium text-ink">{group.title}</h3>
              </div>
              <span className="text-[11px] tabular-nums text-ink3">
                {group.items.length} 项
              </span>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {group.items.map((label) => {
                const icon = SKILL_ICON_MAP[label];
                return (
                  <span
                    key={label}
                    className="inline-flex items-center gap-2 rounded-xl bg-subtle px-3 py-1.5 text-[12px] font-medium leading-5 text-ink ring-1 ring-inset ring-line"
                  >
                    {icon ? (
                      <SpriteIcon name={icon} className="h-3.5 w-3.5 text-ink2" />
                    ) : (
                      <span
                        aria-hidden
                        className="h-1.5 w-1.5 shrink-0 rounded-full bg-ink3 opacity-50"
                      />
                    )}
                    <span>{label}</span>
                  </span>
                );
              })}
            </div>

            {group.refs && group.refs.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <span className="mr-0.5 text-[11px] text-ink3">代表项目</span>
                {group.refs.map((ref) => (
                  <button
                    key={`${group.code}-${ref.id}-${ref.label}`}
                    type="button"
                    onClick={() => onOpenProject(ref.id)}
                    className="group inline-flex items-center gap-1 rounded-full bg-panel px-2.5 py-1 text-[11px] font-medium leading-4 text-ink2 ring-1 ring-inset ring-line transition-colors hover:bg-subtle hover:text-ink hover:ring-ink3"
                  >
                    <span>{ref.label}</span>
                    <ArrowUpRight
                      size={11}
                      className="shrink-0 text-ink3 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
                    />
                  </button>
                ))}
              </div>
            )}
          </section>
        ))}
      </div>

      <StepBar>
        <span className="text-[12px] text-ink3">按板块浏览完整项目实证</span>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className={stepClass}
            onClick={() => onNavigate("opensource")}
          >
            个人开源
            <ArrowUpRight size={13} />
          </button>
          <button
            type="button"
            className={stepClass}
            onClick={() => onNavigate("projects")}
          >
            企业实战
            <ArrowUpRight size={13} />
          </button>
        </div>
      </StepBar>
    </>
  );
}

export default function DetailModal() {
  const { modal, openModal, closeModal, goTo } = useRail();
  const [zoomedImage, setZoomedImage] = useState<ProjectArchitectureImage | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const zoomDialogRef = useRef<HTMLDivElement>(null);
  const zoomCloseButtonRef = useRef<HTMLButtonElement>(null);
  const isOpen = modal !== null;
  const isZoomOpen = isOpen && zoomedImage !== null;

  useEffect(() => {
    setZoomedImage(null);
  }, [modal]);

  // Keep the original trigger across next/previous and skills-to-project navigation.
  useLayoutEffect(() => {
    if (!isOpen) return;
    const trigger = document.activeElement;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
      if (trigger instanceof HTMLElement && trigger.isConnected) {
        trigger.focus({ preventScroll: true });
      }
    };
  }, [isOpen]);

  useLayoutEffect(() => {
    if (modal) closeButtonRef.current?.focus({ preventScroll: true });
  }, [modal]);

  useLayoutEffect(() => {
    if (!isZoomOpen) return;
    const trigger = document.activeElement;
    zoomCloseButtonRef.current?.focus({ preventScroll: true });
    return () => {
      const dialog = dialogRef.current;
      if (!dialog) return;
      if (trigger instanceof HTMLElement && dialog.contains(trigger)) {
        trigger.focus({ preventScroll: true });
      } else {
        closeButtonRef.current?.focus({ preventScroll: true });
      }
    };
  }, [isZoomOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (isZoomOpen) {
          setZoomedImage(null);
        } else {
          closeModal();
        }
        return;
      }

      if (e.key !== "Tab" || e.altKey || e.ctrlKey || e.metaKey) return;
      const dialog = isZoomOpen ? zoomDialogRef.current : dialogRef.current;
      if (!dialog) return;

      let first: HTMLElement | undefined;
      let last: HTMLElement | undefined;
      for (const element of dialog.querySelectorAll<HTMLElement>(tabStopSelector)) {
        if (
          (element.hasAttribute("tabindex") && element.tabIndex < 0) ||
          element.matches(":disabled") ||
          element.getClientRects().length === 0 ||
          getComputedStyle(element).visibility !== "visible"
        ) continue;
        first ??= element;
        last = element;
      }

      const active = document.activeElement;
      if (!first || active === dialog || !dialog.contains(active) || active === (e.shiftKey ? first : last)) {
        e.preventDefault();
        (e.shiftKey ? last ?? dialog : first ?? dialog).focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, isZoomOpen, closeModal]);

  if (!modal) return null;

  const projectIndex =
    modal.type === "project" ? profile.projects.findIndex((p) => p.id === modal.id) : -1;
  const methodIndex =
    modal.type === "method" ? profile.methods.findIndex((m) => m.id === modal.id) : -1;
  const thread = modal.type === "thread" ? profile.threads.find((t) => t.id === modal.id) : undefined;

  const project = projectIndex >= 0 ? profile.projects[projectIndex] : undefined;
  const method = methodIndex >= 0 ? profile.methods[methodIndex] : undefined;

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm print:hidden"
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) closeModal();
        }}
      >
        <div
          ref={dialogRef}
          role="dialog"
          tabIndex={-1}
          aria-modal={!isZoomOpen}
          aria-hidden={isZoomOpen || undefined}
          aria-label={
            modal.type === "skills"
              ? "核心能力与工具全景"
              : (project?.name ?? method?.name ?? (thread ? `主线 · ${thread.label}` : "详情"))
          }
          className="w-full max-w-[680px]"
        >
          <Card
            key={modal.type === "skills" ? "skills" : modal.id}
            bento
            interactive={false}
            className="relative max-h-[84dvh] w-full overflow-y-auto p-6 md:p-8"
          >
            <button
              ref={closeButtonRef}
              type="button"
              aria-label="关闭详情"
              onClick={closeModal}
              className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-subtle text-ink2 ring-1 ring-inset ring-line transition-colors hover:text-ink"
            >
              <X size={14} />
            </button>

            {project && (
              <ProjectPanel
                key={project.id}
                project={project}
                index={projectIndex}
                onOpen={(id) => openModal({ type: "project", id })}
                onZoom={setZoomedImage}
              />
            )}

            {method && (
              <MethodPanel
                method={method}
                index={methodIndex}
                onOpen={(id) => openModal({ type: "method", id })}
              />
            )}

            {modal.type === "skills" && (
              <SkillsPanel
                onOpenProject={(id) => openModal({ type: "project", id })}
                onNavigate={(sectionId) => {
                  closeModal();
                  goTo(sectionId);
                }}
              />
            )}

            {thread && (
              <>
                <div className="flex items-center gap-2 pr-10">
                  <span className="inline-flex items-center rounded-full bg-subtle px-2.5 py-1 text-[11px] font-medium text-ink2 ring-1 ring-inset ring-line">
                    主线 · {thread.label}
                  </span>
                </div>

                <h2 className="mt-3 text-[20px] font-medium leading-7 text-ink">{thread.line}</h2>
                <p className="mt-2 text-[14px] leading-7 text-ink2">{thread.detail}</p>

                <div className="mt-4 rounded-xl bg-subtle p-3.5">
                  <p className="text-[11px] font-medium text-ink3">关联项目</p>
                  <p className="mt-1 text-[13px] leading-5 text-ink2">{thread.projectRef}</p>
                </div>

                <StepBar>
                  <span className="text-[12px] text-ink3">在作品列中查看细节</span>
                  <button
                    type="button"
                    className={stepClass}
                    onClick={() => {
                      closeModal();
                      goTo("projects");
                    }}
                  >
                    查看相关项目
                    <ArrowUpRight size={13} />
                  </button>
                </StepBar>
              </>
            )}
          </Card>
        </div>
      </div>

      {zoomedImage && (
        <div
          ref={zoomDialogRef}
          role="dialog"
          tabIndex={-1}
          aria-modal="true"
          aria-label={`架构大图：${zoomedImage.alt}`}
          className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-black/85 p-4 backdrop-blur-md sm:p-8 print:hidden"
          onMouseDown={(e) => e.stopPropagation()}
          onClick={() => setZoomedImage(null)}
        >
          <button
            ref={zoomCloseButtonRef}
            type="button"
            aria-label="关闭大图"
            onClick={(e) => {
              e.stopPropagation();
              setZoomedImage(null);
            }}
            className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-inset ring-white/20 transition-colors hover:bg-white/20 sm:right-6 sm:top-6"
          >
            <X size={16} />
          </button>

          <div
            className="flex max-h-[86dvh] w-full max-w-[1160px] flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              onClick={() => setZoomedImage(null)}
              className="cursor-zoom-out overflow-hidden rounded-2xl bg-[#F8FAFC] p-3 shadow-2xl ring-1 ring-inset ring-white/15 sm:p-4 [html[data-theme='dark']_&]:bg-[#E6ECF3]"
            >
              <img
                src={zoomedImage.src}
                alt={zoomedImage.alt}
                className="max-h-[76dvh] w-auto max-w-full rounded-xl object-contain [html[data-theme='dark']_&]:brightness-[0.96] [html[data-theme='dark']_&]:contrast-[1.02]"
              />
            </div>

            {zoomedImage.caption && (
              <p className="mt-3 max-w-3xl text-center text-[12px] leading-5 text-white/80">
                {zoomedImage.caption}
              </p>
            )}
            <p className="mt-1 text-[11px] text-white/50">点击图片或按 Esc 关闭大图</p>
          </div>
        </div>
      )}
    </>
  );
}
