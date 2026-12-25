import { SiGithub } from "react-icons/si";
import ButtonLink from "@/components/button-link";
import PageTitle from "@/components/page-title";
import { Picture } from "@/components/scenes";
import { projects } from "@/content/projects";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("/project");

export default function Projects() {
  return (
    <>
      <PageTitle title="Things I’ve built" sentence="A full-stack platform for running sports seasons and two everyday browser tools." />
      {projects.map(({ name, description, tech, picture, alt, liveUrl, codeUrl }) => (
        <section key={name} className="gutter">
          <div className="flex flex-wrap items-center gap-x-[72px] gap-y-4 border-t border-line pb-11 pt-9">
            <div className="h-[clamp(320px,29vw,420px)] min-w-0 flex-[1_1_300px]">
              <Picture name={picture} label={alt} />
            </div>
            <div className="min-w-0 flex-[1_1_300px]">
              <h2 className="text-section">{name}</h2>
              <p className="mt-4 max-w-[46ch] text-[19px]">{description}</p>
              <p className="mt-3.5 text-base text-quiet">{tech.join(", ")}</p>
              <div className="mt-[26px] flex flex-wrap gap-3">
                {liveUrl && (
                  <ButtonLink primary href={liveUrl} aria-label={`Open live site: ${name}`}>
                    Open live site
                  </ButtonLink>
                )}
                {codeUrl && (
                  <ButtonLink href={codeUrl} icon={<SiGithub size={19} aria-hidden />} aria-label={`View code: ${name}`}>
                    View code
                  </ButtonLink>
                )}
              </div>
            </div>
          </div>
        </section>
      ))}
    </>
  );
}
