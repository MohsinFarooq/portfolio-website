/** `at` is how far along the mountain trail the stop sits, from 0 to 1. */
export const journey: { at: number; when: string; what: string }[] = [
  { at: 0, when: "2020", what: "Started my degree" },
  { at: 0.4, when: "Sep 2022", what: "Joined Cyberspark as an intern" },
  { at: 0.56, when: "Dec 2022", what: "Became a Frontend Engineer" },
  { at: 0.74, when: "2023", what: "Graduated" },
  { at: 1, when: "Today", what: "Building enterprise apps" },
];

export const roles: { title: string; org: string; dates: string; summary: string; points: string[] }[] = [
  {
    title: "Frontend Engineer",
    org: "Cyberspark",
    dates: "Dec 2022 – Present",
    summary: "Enterprise Angular apps for incident management, device monitoring, and fleet and asset administration.",
    points: [
      "Architected a real-time device monitoring and asset management console in an Nx monorepo.",
      "Built data-heavy grids with sorting, filtering, pagination and inline editing.",
      "Cut load times on high-volume telemetry screens with better change detection, lazy loading and virtualization.",
      "Maintain a shared component library to WCAG 2 AA, tested with Jest and Cypress.",
      "Built a GitLab and Jenkins pipeline that only builds the libraries and apps a change affects.",
      "Delivered German and French versions, led code reviews and mentored junior developers.",
    ],
  },
  {
    title: "Frontend Engineer, intern",
    org: "Cyberspark",
    dates: "Sep – Nov 2022",
    summary: "Fixed UI and functional bugs, wrote Jest unit tests, and worked with Nx and REST API integrations.",
    points: [],
  },
];

export const education: { title: string; org: string; dates: string; summary: string } = {
  title: "Bachelor of Computer Applications",
  org: "Cluster University Srinagar",
  dates: "2020 – 2023",
  summary: "CGPA 8.24. Data structures and algorithms, databases and web development.",
};

export const certifications: { name: string; provider: string }[] = [
  { name: "Angular Developer Certification", provider: "micro1" },
  { name: "The Modern Angular Bootcamp", provider: "Udemy" },
  { name: "HTML, CSS and JavaScript for Web Developers", provider: "Coursera" },
];
