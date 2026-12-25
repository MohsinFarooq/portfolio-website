import type { Link, PictureName } from "./types";

export const profile: {
  name: string;
  jobTitle: string;
  intro: string;
  /** The back of the lanyard badge. */
  badgeBack: { line: string; small: string };
  /** Portrait, 3:4, with the face near the top. See docs/updating-the-site.md. */
  photo: string;
  cvUrl: string;
  email: string;
  /** Shown to search engines only. Leave out to say nothing. */
  location?: { city: string; country: string };
} = {
  name: "Mohsin Farooq",
  jobTitle: "Software Developer",
  intro:
    "I’m a software developer with 4+ years of experience creating seamless, responsive interfaces. I like taking an idea from a rough sketch to something polished, tested and easy to use, with care for every detail along the way.",
  badgeBack: { line: "Srinagar, Kashmir", small: "34.08° N, 74.80° E" },
  photo: "/images/me.jpg",
  cvUrl: "https://drive.google.com/file/d/1UcS1mwbRrosguUhIJiLzM7YW_XEgXlrZ/view",
  email: "mohsinfarooq.ca@gmail.com",
};

export const socials: Link[] = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/mohsin-farooq-352a98215/", icon: "linkedin" },
  { label: "GitHub", href: "https://github.com/MohsinFarooq", icon: "github" },
  { label: "LeetCode", href: "https://leetcode.com/u/mohsin08/", icon: "leetcode" },
];

export const howIWork: { title: string; text: string }[] = [
  { title: "Problem solver", text: "I bring a fresh perspective and enjoy finding better ways to do things." },
  { title: "Adaptable", text: "I settle quickly into fast-changing environments and learn from every new challenge." },
  { title: "Self-motivated", text: "I keep improving my skills, learn independently and aim for excellence in every project." },
];

export const interests: { title: string; text: string; picture: PictureName; alt: string }[] = [
  { title: "Football", text: "I’m passionate about the game.", picture: "football", alt: "A football" },
  { title: "Reading", text: "I’m a dedicated reader.", picture: "book", alt: "An open book" },
  { title: "Writing", text: "It’s my creative outlet.", picture: "pen", alt: "A pen writing a line" },
];
