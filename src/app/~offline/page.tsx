import type { Metadata } from "next";
import PageTitle from "@/components/page-title";

export const metadata: Metadata = { title: "You’re offline", robots: { index: false } };

export default function Offline() {
  return <PageTitle title="You’re offline" sentence="This page hasn’t been saved on your device. The rest of the site still works, so pick another page or try again once you’re connected." />;
}
