/** The space a 3D scene fills. */
export default function SceneCanvas({ name, label, className = "" }: { name: string; label: string; className?: string }) {
  return <div data-scene={name} role="img" aria-label={label} className={`relative h-full w-full ${className}`} />;
}
