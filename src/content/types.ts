export type IconName = "linkedin" | "github" | "leetcode" | "email";
export type PictureName = "trophy" | "weather" | "qrTile" | "football" | "book" | "pen" | "mail";

export interface Link {
  label: string;
  href: string;
  icon: IconName;
}
