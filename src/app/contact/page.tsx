import ContactForm from "@/components/contact-form";
import Icon from "@/components/icon";
import PageTitle from "@/components/page-title";
import { Picture } from "@/components/scenes";
import { profile, socials } from "@/content/profile";
import type { Link } from "@/content/types";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("/contact");

const ways: Link[] = [{ label: profile.email, href: `mailto:${profile.email}`, icon: "email" }, ...socials];

export default function Contact() {
  return (
    <>
      <PageTitle title="Let’s talk" sentence="Whether it’s a role, a project or just a question, I’d be glad to hear from you." />
      <section className="gutter flex flex-wrap gap-x-[88px] gap-y-12 pb-[clamp(48px,5vw,80px)] pt-3">
        <ContactForm />
        <div className="min-w-0 flex-[1_1_300px]">
          <div className="-mt-4 mb-4 h-[260px]">
            <Picture name="mail" label="An envelope with a new-message badge" />
          </div>
          <ul>
            {ways.map(({ label, href, icon }) => (
              <li key={label} className="border-t border-line">
                <a href={href} className="flex min-h-[54px] items-center gap-4 text-[18px] font-medium transition-colors hover:text-main">
                  <span className="text-main">
                    <Icon name={icon} size={20} />
                  </span>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
