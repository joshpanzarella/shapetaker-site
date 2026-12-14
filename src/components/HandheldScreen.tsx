import Image from "next/image";

// The handheld, for the top of a page. With a photo (src/lib/apotheca-photos.ts) it is the photo; without one
// it is a drawn RG40XXV holding a real screen still, so the page never shows an empty slot. Drawn as the real
// one is laid out: upright, the screen on top, the D-pad left and ABXY right, start / select / menu between
// them, the lit stick under the D-pad and the speaker under the face buttons. Charcoal, like the smoke-black shell.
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
      <div className="handheld__bezel">
        <div className="handheld__screen">
          <Image src={still} alt={alt} width={640} height={480} sizes={sizes} priority={priority} quality={90} />
        </div>
        <span className="handheld__led" aria-hidden="true" />
      </div>
      <span className="handheld__well handheld__well--left" aria-hidden="true">
        <span className="handheld__dpad" />
      </span>
      <span className="handheld__well handheld__well--right" aria-hidden="true">
        <span className="handheld__buttons">
          <span>X</span>
          <span>Y</span>
          <span>A</span>
          <span>B</span>
        </span>
      </span>
      <span className="handheld__pill handheld__pill--select" aria-hidden="true" />
      <span className="handheld__pill handheld__pill--start" aria-hidden="true" />
      <span className="handheld__menu" aria-hidden="true" />
      <span className="handheld__stick" aria-hidden="true" />
      <span className="handheld__speaker" aria-hidden="true" />
    </div>
  );
}
