import Image from "next/image";
import Link from "next/link";
import { getVisibleModules } from "@/data/modules";

// A few VCV Rack panels standing side by side on dark rails, each opening its manual. Any slug that is gone or has
// no panel picture is skipped.
export function PanelRow({ slugs, sizes = "(max-width: 960px) 30vw, 10vw" }: { slugs: string[]; sizes?: string }) {
  const modules = getVisibleModules();
  const panels = slugs.flatMap((slug) => modules.filter((m) => m.slug === slug && m.panelImage));
  return (
    <div className="panel-row">
      <div className="panel-row__inner">
        {panels.map((m) => (
          <Link key={m.slug} href={`/modules/${m.slug}`} className="panel-row__panel" aria-label={`${m.name} manual`}>
            <Image src={m.panelImage!.src} alt={m.panelImage!.alt} width={m.panelImage!.width} height={m.panelImage!.height} sizes={sizes} />
          </Link>
        ))}
      </div>
    </div>
  );
}
