import { FaDatabase, FaJava } from "react-icons/fa6";
import {
  SiAngular,
  SiBootstrap,
  SiCss3,
  SiCypress,
  SiDocker,
  SiGit,
  SiGithub,
  SiGitlab,
  SiHtml5,
  SiJavascript,
  SiJenkins,
  SiJest,
  SiJira,
  SiNestjs,
  SiNx,
  SiPrisma,
  SiReactivex,
  SiSass,
  SiSpringboot,
  SiTailwindcss,
  SiTypescript,
} from "react-icons/si";

const icons = {
  FaDatabase,
  FaJava,
  SiAngular,
  SiBootstrap,
  SiCss3,
  SiCypress,
  SiDocker,
  SiGit,
  SiGithub,
  SiGitlab,
  SiHtml5,
  SiJavascript,
  SiJenkins,
  SiJest,
  SiJira,
  SiNestjs,
  SiNx,
  SiPrisma,
  SiReactivex,
  SiSass,
  SiSpringboot,
  SiTailwindcss,
  SiTypescript,
};

export type TechIcon = keyof typeof icons;

export default function TechIcon({ name, size = 20 }: { name: TechIcon; size?: number }) {
  const Icon = icons[name];
  return <Icon size={size} aria-hidden focusable="false" className="flex-none" />;
}
