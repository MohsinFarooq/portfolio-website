export default function Logo({ size = 48 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden focusable="false" className="block">
      <rect width="64" height="64" rx="15" className="fill-main" />
      <path d="M10 49 22 17 32 37 42 17 54 49" fill="none" className="stroke-ink" strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
