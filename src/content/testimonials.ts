import type { AvatarLook } from "@/three/avatar";

export interface Testimonial {
  name: string;
  role: string;
  quote: string;
  avatar: AvatarLook;
}

export const testimonials: Testimonial[] = [
  {
    name: "Manfred Mayer",
    role: "Software Engineer, Founder at Pragtex GmbH",
    quote:
      "I’ve collaborated with Mohsin on several web applications, where he showcased expertise in Angular, SCSS, TypeScript, and Nx, delivering well-structured, maintainable code. His thoughtful approach to design, scalability, and user experience is commendable. While his strengths lie in front-end development, his familiarity with Java, Maven, and Jenkins enables him to support back-end and DevOps tasks when needed. Mohsin’s flexibility, communication skills, and positive attitude make him an invaluable team player.",
    avatar: { style: "swept", hair: "#8A7461", top: "#4E8F8A" },
  },
  {
    name: "Sameer Bhat",
    role: "Full Stack Developer, Founder at Cyberspark",
    quote:
      "I have had the pleasure of working with Mohsin on several software development projects, and he consistently impressed me with his programming skills and innovative approach. Mohsin’s curiosity and eagerness to learn are evident in every task he undertakes, and he always brings a unique perspective to problem-solving. His ability to think outside the box and deliver results efficiently sets him apart as a programmer. Mohsin is a valuable team member and an asset to any project he joins.",
    avatar: { style: "crop", hair: "#20282B", top: "#FFB073", phase: 2 },
  },
];
