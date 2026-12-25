import type { ReactNode } from "react";
import Journey from "@/components/journey";
import PageTitle from "@/components/page-title";
import { certifications, education, journey, roles } from "@/content/experience";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("/experience");

function Row({ title, org, dates, children }: { title: string; org: string; dates?: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap gap-x-16 gap-y-3 border-t border-line pb-[34px] pt-7">
      <div className="flex-[1_1_280px]">
        <h3 className="text-small">{title}</h3>
        <p className="mt-1.5 text-quiet">
          {org}
          {dates && <span className="block">{dates}</span>}
        </p>
      </div>
      <div className="flex-[2_1_320px]">{children}</div>
    </div>
  );
}

export default function Experience() {
  return (
    <>
      <PageTitle narrow title="My journey so far" sentence="The roles, studies and milestones that have shaped how I work." />
      <Journey stops={journey} />
      <section className="gutter pt-[clamp(48px,5vw,76px)]">
        <h2 className="mb-[26px] text-section">Experience</h2>
        {roles.map(({ title, org, dates, summary, points }) => (
          <Row key={title} title={title} org={org} dates={dates}>
            <p className="max-w-[60ch]">{summary}</p>
            {points.length > 0 && (
              <ul className="mt-3 max-w-[62ch] list-disc pl-5">
                {points.map((point) => (
                  <li key={point} className="py-[5px]">
                    {point}
                  </li>
                ))}
              </ul>
            )}
          </Row>
        ))}
      </section>
      <section className="gutter mt-[clamp(40px,4vw,64px)] bg-raised pb-[clamp(32px,3vw,48px)] pt-[clamp(48px,5vw,76px)]">
        <h2 className="mb-[26px] text-section">Education</h2>
        <Row title={education.title} org={education.org} dates={education.dates}>
          <p className="max-w-[60ch]">{education.summary}</p>
        </Row>
        <Row title="Certifications" org="Courses alongside work and study">
          <ul>
            {certifications.map(({ name, provider }) => (
              <li key={name} className="pb-2.5">
                {name} <span className="text-quiet">({provider})</span>
              </li>
            ))}
          </ul>
        </Row>
      </section>
    </>
  );
}
