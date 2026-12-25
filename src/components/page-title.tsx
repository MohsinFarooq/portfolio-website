export default function PageTitle({ title, sentence, narrow }: { title: string; sentence: string; narrow?: boolean }) {
  return (
    <section className="gutter pb-[clamp(24px,3vw,44px)] pt-[clamp(32px,4.5vw,68px)]">
      <h1 className="text-title">{title}</h1>
      <p className={`mt-5 text-[clamp(18px,1.45vw,21px)] text-quiet ${narrow ? "max-w-[44ch]" : "max-w-[56ch]"}`}>{sentence}</p>
    </section>
  );
}
