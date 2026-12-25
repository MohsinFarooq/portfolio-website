import PageTitle from "@/components/page-title";
import StackExplorer from "@/components/stack-explorer";
import { stack } from "@/content/stack";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("/stack");

export default function Stack() {
  return (
    <>
      <PageTitle title="What I build with" sentence="The languages, frameworks and tools I use, from the interface through to deployment." />
      <StackExplorer stack={stack} />
    </>
  );
}
