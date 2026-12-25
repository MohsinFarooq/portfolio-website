import { FaDownload } from "react-icons/fa6";
import Badge from "@/components/badge";
import ButtonLink from "@/components/button-link";
import { Avatar, Mountains, Picture } from "@/components/scenes";
import { howIWork, interests, profile } from "@/content/profile";
import { testimonials } from "@/content/testimonials";
import { pageMetadata, personJsonLd } from "@/lib/seo";

export const metadata = pageMetadata("/");

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: personJsonLd() }} />
      <Badge />
      <section className="relative -mt-[92px] pt-[92px] nav:min-h-[690px]">
        <div className="absolute inset-x-0 -bottom-10 h-[440px] opacity-[.22] nav:opacity-50">
          <Mountains />
        </div>
        <div className="gutter relative pb-12 pt-[316px] sm:pt-[360px] sideways:max-w-[64%] sideways:pb-8 sideways:pr-0 sideways:pt-3 nav:pb-0 nav:pt-[clamp(40px,6vw,88px)]">
          <h1 className="text-title">Hello! I’m Mohsin.</h1>
          <p className="mt-6 max-w-[48ch] sideways:mt-4 text-[clamp(19px,1.55vw,22px)] leading-[1.55]">{profile.intro}</p>
          <ButtonLink primary href={profile.cvUrl} icon={<FaDownload size={17} aria-hidden />} className="mt-8 min-h-[52px] sideways:mt-5 !px-[26px]">
            Download CV
          </ButtonLink>
        </div>
      </section>

      <section className="gutter relative flex flex-wrap gap-x-[clamp(48px,6vw,96px)] gap-y-14 pb-[clamp(48px,5vw,80px)] pt-[clamp(40px,4vw,64px)]">
        <div className="min-w-0 flex-[1_1_320px]">
          <h2 className="mb-6 text-section">How I work</h2>
          {howIWork.map(({ title, text }) => (
            <div key={title} className="flex min-h-[134px] flex-col justify-center border-t border-line py-5">
              <h3 className="text-small">{title}</h3>
              <p className="mt-1.5 max-w-[46ch] text-quiet">{text}</p>
            </div>
          ))}
        </div>
        <div className="min-w-0 flex-[1_1_320px]">
          <h2 className="mb-6 text-section">Away from the keyboard</h2>
          {interests.map(({ title, text, picture, alt }) => (
            <div key={title} className="flex min-h-[134px] items-center gap-[22px] border-t border-line py-1">
              <div className="h-[126px] w-[142px] flex-none">
                <Picture name={picture} label={alt} />
              </div>
              <div>
                <h3 className="text-small">{title}</h3>
                <p className="mt-1.5 text-quiet">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="gutter pb-[clamp(56px,6vw,88px)] pt-[clamp(40px,4vw,64px)]">
        <h2 className="text-section">Kind words from people I’ve worked with</h2>
        <div className="mt-[clamp(28px,3vw,44px)] flex flex-wrap gap-x-[clamp(48px,6vw,96px)] gap-y-14">
          {testimonials.map(({ name, role, quote, avatar }) => (
            <figure key={name} className="flex-[1_1_320px]">
              <figcaption className="flex items-center gap-5 leading-[1.4]">
                <span className="h-[108px] w-[108px] flex-none overflow-hidden rounded-[26px] bg-raised">
                  <Avatar person={name} look={avatar} />
                </span>
                <span>
                  <strong className="text-[22px] font-semibold tracking-[-0.015em]">{name}</strong>
                  <span className="block text-base text-quiet">{role}</span>
                </span>
              </figcaption>
              <blockquote className="mt-6 max-w-[60ch] text-pretty text-[19px] leading-[1.65]">“{quote}”</blockquote>
            </figure>
          ))}
        </div>
      </section>
    </>
  );
}
