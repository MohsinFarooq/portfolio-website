import Link from "next/link";
import { buttonLook } from "@/components/button-link";
import PageTitle from "@/components/page-title";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <>
      <PageTitle title="Page not found" sentence="The link may be old or mistyped." />
      <div className="gutter pb-24">
        <Link href="/" className={buttonLook(true)}>
          Go to the home page
        </Link>
      </div>
    </>
  );
}
