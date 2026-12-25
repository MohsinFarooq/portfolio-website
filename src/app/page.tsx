import PageTitle from "@/components/page-title";
import { profile } from "@/content/profile";

export default function Home() {
  return <PageTitle title="Hello! I’m Mohsin." sentence={profile.intro} />;
}
