import type { TechIcon } from "@/components/tech-icon";

export const stack: { name: string; items: { name: string; icon: TechIcon }[] }[] = [
  {
    name: "Frontend",
    items: [
      { name: "Angular", icon: "SiAngular" },
      { name: "TypeScript", icon: "SiTypescript" },
      { name: "RxJS", icon: "SiReactivex" },
      { name: "JavaScript", icon: "SiJavascript" },
      { name: "HTML", icon: "SiHtml5" },
      { name: "CSS", icon: "SiCss3" },
      { name: "Sass", icon: "SiSass" },
      { name: "Tailwind CSS", icon: "SiTailwindcss" },
      { name: "Bootstrap", icon: "SiBootstrap" },
    ],
  },
  {
    name: "Backend",
    items: [
      { name: "Java", icon: "FaJava" },
      { name: "Spring Boot", icon: "SiSpringboot" },
      { name: "NestJS", icon: "SiNestjs" },
      { name: "MySQL", icon: "FaDatabase" },
      { name: "Prisma", icon: "SiPrisma" },
    ],
  },
  {
    name: "DevOps and testing",
    items: [
      { name: "Nx", icon: "SiNx" },
      { name: "Docker", icon: "SiDocker" },
      { name: "Jenkins", icon: "SiJenkins" },
      { name: "GitLab CI/CD", icon: "SiGitlab" },
      { name: "Cypress", icon: "SiCypress" },
      { name: "Jest", icon: "SiJest" },
    ],
  },
  {
    name: "Tools",
    items: [
      { name: "Git", icon: "SiGit" },
      { name: "GitHub", icon: "SiGithub" },
      { name: "GitLab", icon: "SiGitlab" },
      { name: "Jira", icon: "SiJira" },
    ],
  },
];
