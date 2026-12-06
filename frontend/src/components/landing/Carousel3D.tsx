import Image, { StaticImageData } from "next/image";

export interface Slide {
  src: StaticImageData;
  label: string;
}

// A ring of photos rotating in 3D space (pure CSS; pauses on hover)
export default function Carousel3D({ slides }: { slides: Slide[] }) {
  const step = 360 / slides.length;
  return (
    <div className="carousel-stage" role="img" aria-label="Photos of weddings, parties, dinners and conferences">
      <div className="carousel-ring" style={{ ["--n" as string]: slides.length }}>
        {slides.map((s, i) => (
          <figure
            key={s.label}
            className="carousel-item"
            style={{ ["--a" as string]: `${i * step}deg` }}
          >
            <Image src={s.src} alt="" fill sizes="260px" placeholder="blur" className="object-cover" />
            <figcaption>{s.label}</figcaption>
          </figure>
        ))}
      </div>
      <div aria-hidden="true" className="carousel-floor" />
    </div>
  );
}
