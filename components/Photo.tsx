import { asset } from "@/lib/config";

type Props = { name: string; alt: string; widths?: number[]; className?: string; eager?: boolean; full?: boolean; sizes?: string };

/** Phones held upright get a ready-cropped portrait file. Everyone else gets the size that fits. */
export function Photo({ name, alt, widths = [1280, 1920, 2720], className, eager, full, sizes = "max(100vw, 178vh)" }: Props) {
  return (
    <picture className={className}>
      {!full && <source media="(orientation: portrait) and (max-width: 700px)" srcSet={asset(`media/${name}-m.webp`)} />}
      <img
        src={asset(`media/${name}-1280.webp`)}
        srcSet={widths.map((w) => `${asset(`media/${name}-${w}.webp`)} ${w}w`).join(", ")}
        sizes={full ? "(max-width: 700px) 1280px, max(100vw, 178vh)" : sizes} alt={alt} decoding="async"
        loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined}
      />
    </picture>
  );
}
