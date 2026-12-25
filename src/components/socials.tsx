import { socials } from "@/content/profile";
import ButtonLink from "./button-link";
import Icon from "./icon";

/** The profile links: icons only, or with their names. */
export default function Socials({ labels = false }: { labels?: boolean }) {
  return socials.map(({ label, href, icon }) =>
    labels ? (
      <ButtonLink key={label} href={href} icon={<Icon name={icon} />} className="!px-[18px]">
        {label}
      </ButtonLink>
    ) : (
      <ButtonLink key={label} href={href} aria-label={label} title={label} icon={<Icon name={icon} />} className="w-[46px] !min-h-[46px] !px-0" />
    ),
  );
}
