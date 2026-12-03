import Image from "next/image";

// The handheld, for the top of a page. With a photo (src/lib/apotheca-photos.ts) it is the photo; without one
// it is a plain drawn body holding a real screen still, so the page never shows an empty slot.
export function HandheldScreen({
  photo,
  still,
  alt,
  priority = false,
  sizes,
}: {
  photo: string | null;
  still: string;
  alt: string;
  priority?: boolean;
  sizes: string;
}) {
  if (photo) {
    return (
      <div className="handheld-photo">
        <Image src={photo} alt="The Anbernic RG40XXV handheld running Apotheca" fill sizes={sizes} priority={priority} />
      </div>
    );
  }

  return (
    <div className="handheld">
      <div className="handheld__side" aria-hidden="true">
        <span className="handheld__dpad" />
        <span className="handheld__stick" />
      </div>
      <div className="handheld__screen">
        <Image src={still} alt={alt} width={640} height={480} sizes={sizes} priority={priority} quality={90} />
      </div>
      <div className="handheld__side" aria-hidden="true">
        <span className="handheld__buttons">
          <span>X</span>
          <span>Y</span>
          <span>A</span>
          <span>B</span>
        </span>
      </div>
    </div>
  );
}
