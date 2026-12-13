import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { RailContext, useRail, type ModalTarget } from "./railContext";
import Navbar from "./Navbar";
import StageChrome from "./StageChrome";

export { useRail };

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);

const columnsOf = (root: ParentNode = document) =>
  Array.from(root.querySelectorAll<HTMLElement>("[data-col]"));

function activeColumnAt(cols: HTMLElement[], probe: number, atEnd: boolean) {
  if (cols.length === 0) return "top";
  if (atEnd) return cols[cols.length - 1].id;
  let current = cols[0].id;
  for (const c of cols) if (c.offsetLeft <= probe) current = c.id;
  return current;
}

function useIsDesktop() {
  const [desktop, setDesktop] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(min-width: 860px)").matches
  );
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 860px)");
    const sync = () => setDesktop(mq.matches);
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return desktop;
}

const WIDTHS = {
  sm: "stage:w-[280px]",
  md: "stage:w-[360px]",
  bento: "stage:w-[428px]",
  carousel: "stage:w-[426px]",
  intro: "stage:w-[711px]",
  opensource: "stage:w-[615px]",
  enterprise: "stage:w-[1082px]",
  closing: "stage:w-[656px]",
  work: "stage:w-[1347px]",
  wide: "stage:w-[720px]",
} as const;

/**
 * Horizontal Bento slot: on desktop, every slot is an exact 520px-tall block
 * inside the centered horizontal strip (no noisy column header above cards).
 */
export function Column({
  id,
  index,
  label,
  children,
  size = "md",
  className = "",
}: {
  id: string;
  index?: string;
  label: string;
  children: ReactNode;
  size?: keyof typeof WIDTHS;
  className?: string;
}) {
  const { activeId, goTo } = useRail();
  const isActive = activeId === id;
  const isFirst = index === "01";

  return (
    <section
      id={id}
      data-col
      data-index={index}
      data-label={label}
      aria-label={label}
      className={`rail-col group/col relative flex w-full shrink-0 scroll-mt-24 flex-col stage:h-[520px] print:h-auto ${WIDTHS[size]} ${className}`}
    >
      {/* 板块间垂直微刻度分割线（仅在桌面端板块间隙正中浮现，不破坏 520px 卡片高度） */}
      {!isFirst && (
        <div
          aria-hidden
          className="no-print pointer-events-none absolute -left-[18.5px] top-8 hidden h-[456px] w-px stage:block"
        >
          <div className="h-full w-px bg-gradient-to-b from-transparent via-line to-transparent" />
          <span className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rotate-45 rounded-[1px] bg-panel ring-1 ring-line" />
        </div>
      )}

      {/* 浮于 520px 卡带顶沿外侧的微缩章节锚标：不动卡片高度，让每个板块边界一目了然 */}
      {index && (
        <button
          type="button"
          onClick={() => goTo(id)}
          className={`no-print relative mb-2.5 flex w-fit items-center gap-2 rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-all duration-300 stage:absolute stage:-top-8 stage:left-0.5 stage:mb-0 ${
            isActive
              ? "bg-panel text-ink shadow-[var(--card-shadow)]"
              : "text-ink3 hover:text-ink2"
          }`}
        >
          <span
            aria-hidden
            className={`h-1.5 w-1.5 rounded-full transition-all duration-300 ${
              isActive
                ? "bg-accent shadow-[0_0_8px_var(--accent)]"
                : "bg-ink3 opacity-40 group-hover/col:bg-ink2 group-hover/col:opacity-100"
            }`}
          />
          <span className="tracking-[0.03em]">{label}</span>
        </button>
      )}

      {children}
    </section>
  );
}

export default function Rail({
  children,
  modalSlot,
}: {
  children: ReactNode;
  modalSlot?: ReactNode;
}) {
  const desktop = useIsDesktop();
  const stageRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState("top");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [modal, setModal] = useState<ModalTarget>(null);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  const openModal = useCallback((target: Exclude<ModalTarget, null>) => {
    setModal(target);
  }, []);

  const closeModal = useCallback(() => {
    setModal(null);
  }, []);

  const goTo = useCallback(
    (id: string) => {
      const el = document.getElementById(id);
      if (!el) return;
      const smooth = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth";
      if (desktop) {
        const stage = stageRef.current;
        if (!stage) return;
        const top = stage.getBoundingClientRect().top + window.scrollY;
        const targetOffset = Math.max(0, el.offsetLeft - 72);
        window.scrollTo({ top: top + targetOffset, behavior: smooth });
      } else {
        el.scrollIntoView({ behavior: smooth, block: "start" });
      }
    },
    [desktop]
  );

  // Desktop: vertical scroll drives horizontal translation of the 520px Bento strip
  useEffect(() => {
    if (!desktop) return;
    const stage = stageRef.current;
    const rail = railRef.current;
    if (!stage || !rail) return;
    let travel = 0;
    let frame = 0;

    const paint = () => {
      frame = 0;
      const top = stage.getBoundingClientRect().top + window.scrollY;
      const x = clamp(window.scrollY - top, 0, travel);
      rail.style.transform = `translate3d(${-x}px, 0, 0)`;
      const p = travel > 0 ? x / travel : 0;
      document.documentElement.style.setProperty("--rail-progress", p.toFixed(4));
      const probe = x + window.innerWidth * 0.35;
      const current = activeColumnAt(columnsOf(), probe, travel > 0 && x >= travel - 2);
      setActiveId((prev) => (prev === current ? prev : current));
    };

    const layout = () => {
      travel = Math.max(0, rail.scrollWidth - window.innerWidth);
      stage.style.height = `${window.innerHeight + travel}px`;
      paint();
    };

    let layoutFrame = 0;
    const scheduleLayout = () => {
      if (layoutFrame) return;
      layoutFrame = requestAnimationFrame(() => {
        layoutFrame = 0;
        layout();
      });
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };

    layout();
    let frameA = 0;
    let frameB = 0;
    frameA = requestAnimationFrame(() => {
      layout();
      frameB = requestAnimationFrame(layout);
    });
    document.fonts?.ready.then(layout).catch(() => {});
    const ro =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(scheduleLayout) : null;
    ro?.observe(rail);
    window.addEventListener("resize", layout);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(frameA);
      cancelAnimationFrame(frameB);
      cancelAnimationFrame(layoutFrame);
      ro?.disconnect();
      window.removeEventListener("resize", layout);
      window.removeEventListener("scroll", onScroll);
      rail.style.transform = "";
      stage.style.height = "";
    };
  }, [desktop]);

  // Desktop: translate horizontal trackpad swipes (deltaX / Shift+wheel) and Left/Right arrow keys into rail travel
  useEffect(() => {
    if (!desktop || modal) return;

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return;
      const isHorizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY) && e.deltaX !== 0;
      const isShiftWheel = e.shiftKey && e.deltaY !== 0 && e.deltaX === 0;
      if (!isHorizontal && !isShiftWheel) return;

      const raw = isHorizontal ? e.deltaX : e.deltaY;
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1;
      const delta = raw * unit;

      e.preventDefault();
      window.scrollBy({ top: delta, behavior: "auto" });
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      const stage = stageRef.current;
      const rail = railRef.current;
      if (!stage || !rail) return;

      const top = stage.getBoundingClientRect().top + window.scrollY;
      const travel = Math.max(0, rail.scrollWidth - window.innerWidth);
      const step = e.key === "ArrowRight" ? 420 : -420;
      const nextY = clamp(window.scrollY + step, top, top + travel);
      const smooth = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth";

      e.preventDefault();
      window.scrollTo({ top: nextY, behavior: smooth });
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [desktop, modal]);

  const onNativeScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const max = el.scrollWidth - el.clientWidth;
    document.documentElement.style.setProperty(
      "--rail-progress",
      (max > 0 ? el.scrollLeft / max : 0).toFixed(4)
    );
    const current = activeColumnAt(
      columnsOf(el),
      el.scrollLeft + el.clientWidth * 0.4,
      max > 0 && el.scrollLeft >= max - 2
    );
    setActiveId((prev) => (prev === current ? prev : current));
  };

  useEffect(() => {
    if (desktop) return;
    const el = railRef.current;
    if (!el) return;
    const sync = () =>
      setActiveId(
        activeColumnAt(columnsOf(el), el.scrollLeft + el.clientWidth * 0.4, false)
      );
    sync();
    const frame = requestAnimationFrame(sync);
    return () => cancelAnimationFrame(frame);
  }, [desktop]);

  return (
    <RailContext.Provider
      value={{ activeId, goTo, theme, toggleTheme, modal, openModal, closeModal }}
    >
      <Navbar />
      {desktop ? (
        <div ref={stageRef} className="stage-wrap relative">
          <div className="rail-viewport sticky top-0 flex items-center overflow-hidden">
            <div
              ref={railRef}
              className="rail flex h-[520px] items-stretch gap-9 px-[72px]"
            >
              {children}
            </div>
          </div>
        </div>
      ) : (
        <div ref={railRef} className="flex flex-col gap-12 px-5 pt-24">
          {children}
        </div>
      )}
      <StageChrome />
      {modalSlot}
    </RailContext.Provider>
  );
}
