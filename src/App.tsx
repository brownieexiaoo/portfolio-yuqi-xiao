import Rail from "./components/Rail";
import Hero from "./components/Hero";
import About from "./components/About";
import Projects from "./components/Projects";
import Methods from "./components/Methods";
import Experience from "./components/Experience";
import DetailModal from "./components/DetailModal";
import FloatingBrandExport from "./components/FloatingBrandExport";
import skillsSpriteRaw from "./assets/skills-sprite.svg?raw";

/**
 * 严格对标 horizontal.framer.website 的 520px 居中横向 Bento 舞台（6 板块，与顶栏 1:1 对应）：
 * 01 Hero (711×520, 含 3D 点阵地球与头像)
 * 02 Bento Cluster (428×520, 三项量化成果 + 邮箱条 + 三条主线)
 * 03 个人开源 (615×520, omni-mem + 615×112 可点击技能跑马灯 + 饰品积木式出图 Skill)
 * 04 企业实战 (1082×520, 三张 350×520 等高企业主卡)
 * 05 方法手记 (360×520, 三张 163px 等高方法手记卡)
 * 06 经历与联系 (656×520, 360×520 工作与教育双卡 + 280×520 卡通名片与联系简历卡)
 */
export default function App() {
  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-0 w-0 overflow-hidden"
        dangerouslySetInnerHTML={{
          __html: skillsSpriteRaw.replace('style="display:none"', ""),
        }}
      />
      <main>
        <Rail modalSlot={<DetailModal />}>
          <Hero />
          <About />
          <Projects />
          <Methods />
          <Experience />
        </Rail>
      </main>
      <FloatingBrandExport />
    </>
  );
}
