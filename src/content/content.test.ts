import { journey, roles } from "./experience";
import { profile, socials } from "./profile";
import { projects } from "./projects";
import { stack } from "./stack";
import { testimonials } from "./testimonials";

const MANFRED = "I’ve collaborated with Mohsin on several web applications, where he showcased expertise in Angular, SCSS, TypeScript, and Nx, delivering well-structured, maintainable code. His thoughtful approach to design, scalability, and user experience is commendable. While his strengths lie in front-end development, his familiarity with Java, Maven, and Jenkins enables him to support back-end and DevOps tasks when needed. Mohsin’s flexibility, communication skills, and positive attitude make him an invaluable team player.";
const SAMEER = "I have had the pleasure of working with Mohsin on several software development projects, and he consistently impressed me with his programming skills and innovative approach. Mohsin's curiosity and eagerness to learn are evident in every task he undertakes, and he always brings a unique perspective to problem-solving. His ability to think outside the box and deliver results efficiently sets him apart as a programmer. Mohsin is a valuable team member and an asset to any project he joins.";

test("testimonials are word for word", () => {
  const plain = (s: string) => s.replace(/’/g, "'");
  expect(testimonials.map((t) => plain(t.quote))).toEqual([MANFRED, SAMEER].map(plain));
});

test("content is complete", () => {
  expect(projects.map((p) => p.name)).toEqual(["Sports Management System", "Weatherly360", "WebQR Generator"]);
  expect(stack.map((s) => [s.name, s.items.length])).toEqual([["Frontend", 9], ["Backend", 5], ["DevOps and testing", 6], ["Tools", 4]]);
  expect(journey.map((j) => j.at)).toEqual([0, 0.4, 0.56, 0.74, 1]);
});

test("the sports project links to its code only", () => {
  expect(projects[0].codeUrl).toBe("https://github.com/MohsinFarooq/asc-sports-manager");
  expect(projects[0].liveUrl).toBeUndefined();
});

test("the phone number is not published", () => {
  expect(JSON.stringify([profile, socials])).not.toMatch(/tel:|6006/);
});

test("no placeholder text can ship", () => {
  expect(JSON.stringify([profile, projects, stack, roles, testimonials])).not.toMatch(/\[[A-Z]|lorem|TODO/);
});
