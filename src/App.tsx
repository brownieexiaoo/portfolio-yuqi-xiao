import { items, sections } from "./data/content";
import Rail, { Column } from "./components/Rail";
import Hero from "./components/Hero";
import About from "./components/About";
import Projects, { projectMinWidth } from "./components/Projects";
import Methods from "./components/Methods";
import Experience from "./components/Experience";
import DetailModal from "./components/DetailModal";
import FloatingBrandExport from "./components/FloatingBrandExport";
import StageBackdrop from "./components/StageBackdrop";
import skillsSpriteRaw from "./assets/skills-sprite.svg?raw";

const panels = { top: Hero, about: About, methods: Methods, experience: Experience };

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
      <StageBackdrop />
      <div className="relative">
        <main className="relative">
          <Rail modalSlot={<DetailModal />}>
            {sections.map((section, i) => {
              const { id, label, span } = section;
              const props = { id, label, span, index: String(i + 1).padStart(2, "0") };
              if ("category" in section) {
                const { category } = section;
                const projects = items.filter((p) => p.category === category);
                return (
                  <Column key={id} {...props} minWidth={projectMinWidth(category, projects)}>
                    <Projects category={category} items={projects} />
                  </Column>
                );
              }
              const Panel = panels[section.id];
              return <Column key={id} {...props}><Panel /></Column>;
            })}
          </Rail>
        </main>
        <FloatingBrandExport />
      </div>
    </>
  );
}
