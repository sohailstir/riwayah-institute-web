import Image from "next/image";
import { RubElHizb } from "@/components/brand/RubElHizb";
import { StarLattice } from "@/components/brand/StarLattice";
import { cn } from "@/lib/cn";
import { directorPortraitSrc } from "@/lib/media";

interface DirectorPortraitProps {
  /** Unique id prefix for the background pattern. */
  id: string;
  name: string;
  title: string;
  /** Arabic name shown in the monogram when no photograph has been added. */
  arabicName: string;
  sizes?: string;
  className?: string;
}

/**
 * The Academic Director in an arch (miḥrāb) frame: the photograph at
 * /public/faculty/academic-director.(jpg|png|webp) when present, otherwise
 * an Arabic monogram.
 */
export function DirectorPortrait({ id, name, title, arabicName, sizes, className }: DirectorPortraitProps) {
  return (
    <div className={cn("relative overflow-hidden bg-heritage", className)}>
      <StarLattice id={`${id}-lattice`} opacity={0.09} />
      {directorPortraitSrc ? (
        <>
          <Image
            src={directorPortraitSrc}
            alt={`${name}, ${title}`}
            fill
            sizes={sizes ?? "(min-width: 768px) 32vw, 100vw"}
            className="object-cover object-top"
          />
          <div aria-hidden className="absolute inset-0 bg-linear-to-t from-forest/70 via-transparent to-transparent" />
          <div aria-hidden className="absolute inset-6 rounded-t-[999px] ring-1 ring-gold/60" />
        </>
      ) : (
        <div className="absolute inset-6 flex flex-col items-center justify-end rounded-t-[999px] pb-10 ring-1 ring-gold/40">
          <RubElHizb animate={false} variant="simple" strokeWidth={2} className="size-24 text-gold/70" />
          <p lang="ar" className="mt-7 font-arabic text-[2rem] leading-none text-gold-soft">
            {arabicName}
          </p>
          <p className="eyebrow mt-4 text-[10px] text-ivory/55">{title}</p>
        </div>
      )}
    </div>
  );
}
