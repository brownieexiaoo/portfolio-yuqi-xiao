import Rail from "./components/Rail";
import Hero from "./components/Hero";
import About from "./components/About";
import Projects from "./components/Projects";
import Skills from "./components/Skills";
import Methods from "./components/Methods";
import Experience from "./components/Experience";
import Contact from "./components/Contact";
import DetailModal from "./components/DetailModal";
import FloatingBrandExport from "./components/FloatingBrandExport";

/**
 * 严格对标 horizontal.framer.website 的 520px 居中横向 Bento 舞台：
 * 01 Hero (711×520, 含 3D 点阵地球与头像)
 * 02 Bento Cluster (428×520, 三项量化成果 + 邮箱条 + 三条主线)
 * 03 Work Mosaic (1347×520, 350×520 双主卡 + 300×188 双副卡 + 615×113 技能图标跑马灯 + 615×188 复盘卡)
 * 04 Architecture Carousel (426×520, 交互式架构与决策轮播卡)
 * 05 Methods Stack (360×520, 三张 163px 等高方法手记卡)
 * 06 Experience & Education (360×520, 工作与教育双卡)
 * 07 Closing CTA (280×520, 竖版收尾联系与简历卡)
 */
export default function App() {
  return (
    <>
      <main>
        <Rail modalSlot={<DetailModal />}>
          <Hero />
          <About />
          <Projects />
          <Skills />
          <Methods />
          <Experience />
          <Contact />
        </Rail>
      </main>
      <FloatingBrandExport />
    </>
  );
}
