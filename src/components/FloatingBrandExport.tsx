import { profile } from "../data/profile";
import { useState } from "react";
import { Download, FileDown, Loader2 } from "lucide-react";

/**
 * 右下角胶囊控制：贴合 horizontal.framer.website 右下角白色微徽章的体量，
 * 提供一键导出 A4 PDF 与下载原始简历 PDF。
 */
export default function FloatingBrandExport() {
  const [busy, setBusy] = useState(false);

  const onExport = () => {
    setBusy(true);
    const t = window.setTimeout(() => {
      const cleanup = () => {
        setBusy(false);
        window.removeEventListener("afterprint", cleanup);
      };
      window.addEventListener("afterprint", cleanup);
      window.print();
      window.setTimeout(cleanup, 1500);
    }, 60);
    return () => window.clearTimeout(t);
  };

  return (
    <aside
      className="no-print fixed bottom-6 compact:bottom-2 right-6 z-40 hidden items-center gap-1.5 rounded-[10px] bg-panel p-1 stage:flex"
      style={{ boxShadow: "var(--card-shadow)" }}
      aria-label="简历与导出"
    >
      <button
        type="button"
        onClick={onExport}
        disabled={busy}
        aria-label="打印导出 PDF"
        className="inline-flex h-7 items-center gap-1.5 rounded-[6px] px-2.5 text-[12px] font-medium text-ink2 transition-colors hover:bg-subtle hover:text-ink disabled:opacity-60"
      >
        {busy ? <Loader2 size={12} className="animate-spin" /> : <FileDown size={12} />}
        导出 PDF
      </button>
      <a
        href={profile.hero.secondaryCta.href}
        download={profile.resumeName}
        aria-label="下载简历 PDF"
        className="inline-flex h-7 items-center gap-1.5 rounded-[6px] bg-ink px-3 text-[12px] font-medium text-void transition-opacity hover:opacity-90"
      >
        <Download size={12} />
        简历 PDF
      </a>
    </aside>
  );
}
