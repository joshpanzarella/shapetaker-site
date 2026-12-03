import Image from "next/image";
import Link from "next/link";
import { FadeIn } from "@/components/FadeIn";
import { PageHeader } from "@/components/PageHeader";
import { getBlogPosts, getNoteScreens } from "@/lib/blog";

export const metadata = {
  title: "notes | shapetaker",
};

function formatDate(date: string) {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }).toLowerCase();
}

export default function Blog() {
  const posts = [...getBlogPosts()].sort((a, b) => b.frontmatter.date.localeCompare(a.frontmatter.date));
  const screens = getNoteScreens(3);

  const art = screens.length > 0 && (
    <div className="page-head__screens">
      <Link href={`/blog/${screens[0].slug}`} className="screen-frame" aria-label={screens[0].title}>
        <Image src={screens[0].src} alt="" width={640} height={480} sizes="30vw" />
      </Link>
      {screens.length > 1 && (
        <div className="page-head__screens-side">
          {screens.slice(1).map((screen) => (
            <Link key={screen.src} href={`/blog/${screen.slug}`} className="screen-frame" aria-label={screen.title}>
              <Image src={screen.src} alt="" width={640} height={480} sizes="18vw" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <main>
      <section className="page-shell blog-top">
        <PageHeader art={art}>
          <h1 className="brand-title">field notes</h1>
          <p>
            what I&apos;m building and how it&apos;s going: Apotheca, the VCV Rack modules, and whatever else ends up on the pile.
          </p>
        </PageHeader>
      </section>

      <section className="content-band content-band--dark home-notes blog-list" aria-label="every note">
        {posts.length > 0 ? (
          <ul className="home-notes__list">
            {posts.map((post, index) => (
              <li key={post.slug} className={index === 0 ? "home-note home-note--first" : "home-note"}>
                <FadeIn direction="up" delay={index * 80} className="h-full">
                  <Link className="home-note__link" href={`/blog/${post.slug}`}>
                    {post.frontmatter.image && (
                      <span className="home-note__image">
                        <Image src={post.frontmatter.image} alt="" fill sizes="(max-width: 760px) calc(100vw - 2rem), 40vw" />
                      </span>
                    )}
                    <span className="home-note__body">
                      <time className="home-note__date" dateTime={post.frontmatter.date}>{formatDate(post.frontmatter.date)}</time>
                      <span className="home-note__title">{post.frontmatter.title}</span>
                      <span className="home-note__summary">{post.frontmatter.summary}</span>
                    </span>
                  </Link>
                </FadeIn>
              </li>
            ))}
          </ul>
        ) : (
          <p className="blog-list__empty">No notes yet.</p>
        )}
      </section>
    </main>
  );
}
