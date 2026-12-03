import blogData from "@/data/blog-posts.json";

export type BlogPostFrontmatter = {
  title: string;
  date: string;
  summary: string;
  image?: string;
  tags?: string[];
};

export type BlogPost = {
  slug: string;
  frontmatter: BlogPostFrontmatter;
  content: string;
  contentHtml: string;
};

export function getBlogPosts(): Omit<BlogPost, "content" | "contentHtml">[] {
  return blogData.map((post) => ({
    slug: post.slug,
    frontmatter: post.frontmatter as BlogPostFrontmatter
  }));
}

export function getBlogPost(slug: string): BlogPost | null {
  const post = blogData.find((p) => p.slug === slug);
  if (!post) {
    return null;
  }
  
  return {
    slug: post.slug,
    frontmatter: post.frontmatter as BlogPostFrontmatter,
    content: post.content,
    contentHtml: post.contentHtml
  };
}

// Screens shown in the notes, newest note first, for the top of /blog: the pictures inside the posts (not their
// cover images, which the list below already shows). Only 640x480 screen grabs under /blog/ are taken.
export function getNoteScreens(limit: number): { src: string; slug: string; title: string }[] {
  const posts = [...blogData].sort((a, b) => String(b.frontmatter.date).localeCompare(String(a.frontmatter.date)));
  const covers = new Set(posts.map((p) => (p.frontmatter as BlogPostFrontmatter).image));
  const seen = new Set<string>();
  const screens: { src: string; slug: string; title: string }[] = [];
  for (const post of posts) {
    for (const match of post.contentHtml.matchAll(/<img[^>]*src="(\/blog\/[^"]+\.png)"/g)) {
      const src = match[1];
      if (covers.has(src) || seen.has(src) || src.includes("icon")) continue;
      seen.add(src);
      screens.push({ src, slug: post.slug, title: (post.frontmatter as BlogPostFrontmatter).title });
      if (screens.length >= limit) return screens;
    }
  }
  return screens;
}
