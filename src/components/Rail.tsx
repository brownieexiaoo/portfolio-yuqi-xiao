import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type CSSProperties,
} from "react";
import { ChevronRight } from "lucide-react";
import { RailContext, useRail, type ModalTarget } from "./railContext";
import Navbar from "./Navbar";
import StageChrome from "./StageChrome";

export { useRail };

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);

const STAGE_QUERY = "(min-width: 860px) and (min-height: 660px)";

// Share the same stops for navigation and highlighting. Distribute the available
// travel across all sections so the last two never collapse onto the same stop.
function chapterStops(cols: HTMLElement[], travel: number) {
  const inset = cols[0].offsetLeft;
  const last = cols[cols.length - 1].offsetLeft - inset;
  const usable = window.innerWidth - 2 * inset;
  return cols.flatMap((col) => {
    const start = col.offsetLeft - inset;
    const proportional = (start / last) * travel;
    // Keep each card fully visible when possible; start wide sections at the left.
    const earliest = start - Math.max(0, usable - col.offsetWidth);
    const x = Math.max(earliest, proportional);
    // Keep every page of an expanded project group reachable by keyboard.
    const overflow = Math.max(0, col.offsetWidth - usable);
    const pages = Math.ceil(overflow / usable);
    return Array.from({ length: pages + 1 }, (_, page) => ({
      id: col.id,
      page,
      x: Math.round(x + Math.min(page * usable, overflow)),
    }));
  });
}

function useIsDesktop() {
  const [desktop, setDesktop] = useState(
    () => typeof window !== "undefined" && window.matchMedia(STAGE_QUERY).matches
  );
  useEffect(() => {
    const mq = window.matchMedia(STAGE_QUERY);
    const sync = () => setDesktop(mq.matches);
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return desktop;
}

const SPAN = {
  cover: "stage:mr-16 stage:flex-[0_0_calc(100vw-144px)] stage:items-center",
  narrow: "stage:flex-[0_0_clamp(360px,27vw,420px)]",
  standard: "stage:flex-[0_0_clamp(428px,34vw,540px)]",
  wide: "stage:flex-[0_0_clamp(656px,52vw,840px)]",
  full: "stage:flex-[0_0_var(--track-min,100%)]",
} as const;

export function Column({
  id,
  index,
  label,
  children,
  span,
  minWidth,
  className = "",
}: {
  id: string;
  index?: string;
  label: string;
  children: ReactNode;
  span: keyof typeof SPAN;
  minWidth?: string;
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
      style={{ "--track-min": minWidth } as CSSProperties}
      className={`rail-col group/col relative flex w-full shrink-0 scroll-mt-24 flex-col stage:h-full stage:min-h-0 stage:min-w-[var(--track-min,0px)] print:h-auto ${SPAN[span]} ${className}`}
    >
      {/* 板块间垂直微刻度分割线（仅在桌面端板块间隙正中浮现） */}
      {!isFirst && (
        <div
          aria-hidden
          className="no-print pointer-events-none absolute -left-[18.5px] bottom-8 top-8 hidden w-px stage:block"
        >
          <div className="h-full w-px bg-gradient-to-b from-transparent via-line to-transparent" />
          <span className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rotate-45 rounded-[1px] bg-panel ring-1 ring-line" />
        </div>
      )}

      {/* 浮于卡带顶沿外侧的微缩章节锚标：不动卡片高度，让每个板块边界一目了然 */}
      {index && (
        <button
          type="button"
          aria-current={isActive ? "location" : undefined}
          onClick={() => goTo(id)}
          className={`no-print relative mb-2.5 flex w-fit items-center gap-2 rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-all duration-300 stage:absolute stage:-top-8 stage:left-0.5 stage:mb-0 ${isFirst ? "stage:hidden" : ""} ${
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
  const stops = useRef<ReturnType<typeof chapterStops>>([]);
  const [activeId, setActiveId] = useState("top");
  const activeIdRef = useRef("top");
  const [atStart, setAtStart] = useState(true);
  const atStartRef = useRef(true);
  const [sectionIds, setSectionIds] = useState<string[]>([]);
  const sectionIdsRef = useRef<string[]>([]);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [modal, setModal] = useState<ModalTarget>(null);

  const updateActiveId = useCallback((nextId: string) => {
    if (activeIdRef.current !== nextId) {
      activeIdRef.current = nextId;
      setActiveId(nextId);
    }
  }, []);

  const updateAtStart = useCallback((nextAtStart: boolean) => {
    if (atStartRef.current !== nextAtStart) {
      atStartRef.current = nextAtStart;
      setAtStart(nextAtStart);
    }
  }, []);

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
    (id: string, immediate = false) => {
      const el = document.getElementById(id);
      if (!el) return;
      const behavior = immediate || window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth";
      if (desktop) {
        const stage = stageRef.current;
        if (!stage) return;
        const top = stage.getBoundingClientRect().top + window.scrollY;
        const chapter = el.closest("[data-col]")?.id;
        const target = stops.current.find((stop) => stop.id === chapter);
        if (!target) return;
        if (stage.offsetHeight <= window.innerHeight) updateActiveId(target.id);
        window.scrollTo({ top: top + target.x, behavior });
      } else {
        el.scrollIntoView({ behavior, block: "start" });
      }
    },
    [desktop, updateActiveId]
  );

  const stepSection = useCallback(
    (delta: -1 | 1) => {
      if (!desktop) return;
      const stage = stageRef.current;
      if (!stage || stops.current.length === 0) return;

      const top = stage.getBoundingClientRect().top + window.scrollY;
      const forward = delta > 0;
      const x = window.scrollY - top;
      const ordered = forward ? stops.current : [...stops.current].reverse();
      const next = ordered.find((stop) => (forward ? stop.x > x + 1 : stop.x < x - 1));
      if (!next) return;

      const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth";
      window.scrollTo({ top: top + next.x, behavior });
    },
    [desktop]
  );

  // Keep the same chapter when rotating between the rail and the vertical layout.
  const previousDesktop = useRef(desktop);
  useLayoutEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const stage = stageRef.current;
    const cols = Array.from(rail.querySelectorAll<HTMLElement>("[data-col]"));
    const nextIds = cols.map((col) => col.id);
    if (
      nextIds.length !== sectionIdsRef.current.length ||
      nextIds.some((id, idx) => id !== sectionIdsRef.current[idx])
    ) {
      sectionIdsRef.current = nextIds;
      setSectionIds(nextIds);
    }

    const mode = window.matchMedia(STAGE_QUERY);
    let travel = 0;
    let frame = 0;
    let snapped: { id: string; page: number } | undefined;

    const paint = () => {
      frame = 0;
      if (mode.matches !== desktop) return;
      if (!desktop || !stage) {
        const probe = window.innerHeight * 0.35;
        let current = cols[0];
        for (const col of cols) {
          if (col.getBoundingClientRect().top <= probe) current = col;
        }
        if (current) updateActiveId(current.id);
        updateAtStart(window.scrollY <= 48);
        document.documentElement.style.setProperty("--rail-progress", "0");
        return;
      }

      const x = clamp(-stage.getBoundingClientRect().top, 0, travel);
      rail.style.transform = `translate3d(${-x}px, 0, 0)`;
      document.documentElement.style.setProperty(
        "--rail-progress",
        travel > 0 ? String(clamp(x / travel, 0, 1)) : "0"
      );
      updateAtStart(x <= 48);
      if (!travel) return;
      const nearest = stops.current.reduce((best, stop) =>
        Math.abs(stop.x - x) < Math.abs(best.x - x) ? stop : best
      );
      snapped = Math.abs(nearest.x - x) <= 1 ? nearest : undefined;
      updateActiveId(nearest.id);
    };

    const layout = () => {
      // A rotation can resize the old DOM before React switches layouts.
      if (mode.matches !== desktop) return;
      if (desktop && stage && cols.length > 0) {
        travel = Math.max(0, rail.scrollWidth - window.innerWidth);
        stops.current = chapterStops(cols, travel);
        stage.style.height = `${window.innerHeight + travel}px`;
        if (snapped) {
          const pages = stops.current.filter((stop) => stop.id === snapped?.id);
          const target = pages[snapped.page] ?? pages[pages.length - 1];
          if (target && Math.abs(-stage.getBoundingClientRect().top - target.x) > 1) {
            window.scrollTo({ top: stage.offsetTop + target.x, behavior: "instant" });
          }
        }
      }
      paint();
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };

    layout();
    if (previousDesktop.current !== desktop) {
      previousDesktop.current = desktop;
      goTo(activeIdRef.current, true);
      paint();
    }
    const observer = new ResizeObserver(layout);
    observer.observe(rail);
    cols.forEach((col) => observer.observe(col));
    window.addEventListener("resize", layout);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", layout);
      window.removeEventListener("scroll", onScroll);
      rail.style.transform = "";
      if (stage) stage.style.height = "";
      document.documentElement.style.removeProperty("--rail-progress");
    };
  }, [desktop, goTo, updateActiveId, updateAtStart, children]);

  // Desktop: translate horizontal trackpad swipes (deltaX / Shift+wheel) and Left/Right arrow keys into rail travel
  useEffect(() => {
    const stage = stageRef.current;
    if (!desktop || modal || !stage) return;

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

      e.preventDefault();
      stepSection(e.key === "ArrowRight" ? 1 : -1);
    };

    // Native vertical scrolling and pinch zoom stay with the browser.
    let start: { x: number; y: number; scroll: number } | null = null;
    const onTouchStart = (event: TouchEvent) => {
      const point = event.touches[0];
      start = event.touches.length === 1
        ? { x: point.clientX, y: point.clientY, scroll: window.scrollY }
        : null;
    };
    const onTouchMove = (event: TouchEvent) => {
      if (!start || !event.cancelable) return;
      const point = event.touches[0];
      const dx = start.x - point.clientX;
      const dy = start.y - point.clientY;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
      if (Math.abs(dy) >= Math.abs(dx)) {
        start = null;
        return;
      }
      event.preventDefault();
      window.scrollTo(0, start.scroll + dx);
    };

    stage.addEventListener("touchstart", onTouchStart, { passive: true });
    stage.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKeyDown);
    return () => {
      stage.removeEventListener("touchstart", onTouchStart);
      stage.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [desktop, modal, stepSection]);

  const totalSections = sectionIds.length || 6;
  const activeIdx = sectionIds.indexOf(activeId);
  const activeIndex = activeIdx >= 0 ? activeIdx + 1 : 1;

  return (
    <RailContext.Provider
      value={{
        activeId,
        activeIndex,
        totalSections,
        atStart,
        goTo,
        stepSection,
        theme,
        toggleTheme,
        modal,
        openModal,
        closeModal,
      }}
    >
      <Navbar />
      {desktop ? (
        <div ref={stageRef} className="stage-wrap relative">
          <div className="rail-viewport sticky top-0 flex touch-pan-y touch-pinch-zoom items-center overflow-hidden pt-8 print:pt-0">
            <div
              ref={railRef}
              className="rail flex h-[clamp(516px,calc(400px+13.25vw),628px)] max-h-[calc(100dvh-192px)] shrink-0 items-stretch gap-9 px-[72px] compact:max-h-[calc(100dvh-144px)] print:max-h-none"
            >
              {children}
            </div>
            <button
              type="button"
              onClick={() => stepSection(1)}
              aria-label="向右浏览下一板块"
              title="滚动滚轮或左右滑动触控板浏览"
              aria-hidden={!atStart}
              tabIndex={atStart ? 0 : -1}
              className={`no-print glass-chrome fixed right-4 top-1/2 z-30 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-ink2 transition-all duration-300 hover:text-ink stage:flex print:hidden ${
                atStart
                  ? "translate-x-0 opacity-100"
                  : "pointer-events-none translate-x-2 opacity-0"
              }`}
            >
              <ChevronRight size={18} className="animate-nudge-x" />
            </button>
          </div>
        </div>
      ) : (
        <div ref={railRef} className="mx-auto flex max-w-[860px] flex-col gap-12 px-5 pt-24">
          {children}
        </div>
      )}
      <StageChrome />
      {modalSlot}
    </RailContext.Provider>
  );
}
