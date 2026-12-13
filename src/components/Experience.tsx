import { profile } from "../data/profile";
import { Card } from "./Card";
import { Column } from "./Rail";
import Contact from "./Contact";

export default function Experience() {
  return (
    <Column id="experience" index="06" label="经历与联系" size="closing">
      <div className="grid grid-cols-1 gap-4 stage:h-[520px] stage:grid-cols-[360px_280px] print:h-auto print:grid-cols-1">
        <div className="flex flex-col justify-between gap-4 stage:h-[520px] print:h-auto">
          <Card bento className="flex flex-col justify-between gap-4 p-5 stage:h-[244px] stage:gap-0 print:h-auto">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[13px] font-medium text-ink2">工作经历</p>
              <p className="text-[12px] text-ink3">AIGC 应用落地</p>
            </div>

            <div className="divide-y divide-line">
              {profile.experience.map((e) => (
                <div key={e.company} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="text-[15px] font-medium text-ink">{e.company}</p>
                    <p className="shrink-0 text-[12px] text-ink2">{e.period}</p>
                  </div>
                  <p className="mt-0.5 text-[13px] text-ink2">{e.role}</p>
                  <p className="mt-1 line-clamp-2 text-[12px] leading-4 text-ink3">{e.line}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card bento className="flex flex-col justify-between gap-4 p-5 stage:h-[260px] stage:gap-0 print:h-auto">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[13px] font-medium text-ink2">教育背景</p>
              <p className="text-[12px] text-ink3">QS 前 30 · 2+2</p>
            </div>

            <div className="divide-y divide-line">
              {profile.education.map((ed) => (
                <div key={ed.school} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="text-[15px] font-medium text-ink">{ed.school}</p>
                    <p className="shrink-0 text-[12px] text-ink2">{ed.period}</p>
                  </div>
                  <p className="mt-0.5 text-[12px] text-ink2">
                    {ed.degree} · {ed.note}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <Contact />
      </div>
    </Column>
  );
}
