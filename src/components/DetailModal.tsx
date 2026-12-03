import { useEffect, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import { profile, type Project } from "../data/profile";
import { generatedAssets } from "../data/generatedAssets";
import { Card, Tag } from "./Card";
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

function StepBar({ children }: { children: ReactNode }) {
  return (
    <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
      {children}
    </div>
  );
}

function ProjectPanel({
  project,
  index,
  onOpen,
}: {
  project: Project;
  index: number;
  onOpen: (id: string) => void;
}) {
  const cover = project.cover ? coverMap[project.cover] : null;

  const total = profile.projects.length;
  const prev = profile.projects[(index - 1 + total) % total];
  const next = profile.projects[(index + 1) % total];

  return (
    <>
      <div className="flex items-baseline gap-2.5 pr-10">
        <span className="text-[12px] font-medium text-accent">项目案例</span>
        <span className="text-[12px] text-ink3">{project.period}</span>
      </div>

      <h2 className="mt-2 text-[20px] font-medium leading-7 text-ink">{project.name}</h2>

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
              <span className="shrink-0 tabular-nums">{project.video.duration}</span>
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
        {project.tags.map((t) => (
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

export default function DetailModal() {
  const { modal, openModal, closeModal, goTo } = useRail();

  useEffect(() => {
    if (!modal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
    };
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [modal, closeModal]);

  if (!modal) return null;

  const projectIndex =
    modal.type === "project" ? profile.projects.findIndex((p) => p.id === modal.id) : -1;
  const methodIndex =
    modal.type === "method" ? profile.methods.findIndex((m) => m.id === modal.id) : -1;
  const thread = modal.type === "thread" ? profile.threads.find((t) => t.id === modal.id) : undefined;

  const project = projectIndex >= 0 ? profile.projects[projectIndex] : undefined;
  const method = methodIndex >= 0 ? profile.methods[methodIndex] : undefined;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) closeModal();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={
          project?.name ?? method?.name ?? (thread ? `主线 · ${thread.label}` : "详情")
        }
        className="w-full max-w-[680px]"
      >
        <Card
          bento
          interactive={false}
          className="relative max-h-[84dvh] w-full overflow-y-auto p-6 md:p-8"
        >
          <button
            type="button"
            aria-label="关闭详情"
            onClick={closeModal}
            autoFocus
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
            />
          )}

          {method && (
            <MethodPanel
              method={method}
              index={methodIndex}
              onOpen={(id) => openModal({ type: "method", id })}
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
  );
}
