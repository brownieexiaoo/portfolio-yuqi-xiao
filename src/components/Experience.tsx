import { profile } from "../data/profile";
import { Card } from "./Card";
import Contact from "./Contact";

export default function Experience() {
  return (
    <div className="flex flex-col gap-4 stage:flex-1 stage:flex-row">
      <div className="flex min-w-0 flex-col gap-4 stage:flex-[1_1_56%]">
        <Card bento className="flex flex-col justify-between gap-4 p-5 stage:flex-1 stage:gap-2 stage:p-[clamp(1.25rem,2.75vh,1.75rem)]">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[13px] font-medium text-ink2">工作经历</p>
            <p className="text-[12px] text-ink3">{profile.experienceNote}</p>
          </div>

          <div className="divide-y divide-line">
            {profile.experience.map((e) => (
              <div key={e.company} className="py-3 first:pt-0 last:pb-0 compact:py-2 compact:first:pt-0 compact:last:pb-0">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-[15px] font-medium text-ink stage:text-[clamp(0.9375rem,1.2vw,1.125rem)]">{e.company}</p>
                  <p className="shrink-0 text-[12px] text-ink2">{e.period}</p>
                </div>
                <p className="mt-0.5 text-[13px] text-ink2">{e.role}</p>
                <p className="mt-1 line-clamp-2 text-[12px] leading-4 text-ink3">{e.line}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card bento className="flex flex-col justify-between gap-4 p-5 stage:flex-1 stage:gap-2 stage:p-[clamp(1.25rem,2.75vh,1.75rem)]">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[13px] font-medium text-ink2">教育背景</p>
            <p className="text-[12px] text-ink3">{profile.educationNote}</p>
          </div>

          <div className="divide-y divide-line">
            {profile.education.map((ed) => (
              <div key={ed.school} className="py-3 first:pt-0 last:pb-0 compact:py-2 compact:first:pt-0 compact:last:pb-0">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-[15px] font-medium text-ink stage:text-[clamp(0.9375rem,1.2vw,1.125rem)]">{ed.school}</p>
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
  );
}
