import { notFound } from "next/navigation";
import Link from "next/link";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import { getAllPosts, getPostBySlug } from "@/lib/blog";
import { Diagram } from "@/components/blog/Diagram";

interface Props {
  params: Promise<{ slug: string }>;
}

// Unknown posts get the static 404 page.
export const dynamicParams = false;

export async function generateStaticParams() {
  const posts = await getAllPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const BASE_URL = "https://mehulparekh.vercel.app";
  try {
    const post = await getPostBySlug(slug);
    return {
      title: post.title,
      description: post.description,
      alternates: { canonical: `${BASE_URL}/blog/${slug}` },
      openGraph: {
        type: "article",
        url: `${BASE_URL}/blog/${slug}`,
        title: post.title,
        description: post.description,
        publishedTime: post.date,
        authors: ["Mehul Parekh"],
        tags: post.tags,
        images: ["/og.png"],
      },
      twitter: {
        card: "summary_large_image",
        title: post.title,
        description: post.description,
        images: ["/og.png"],
      },
    };
  } catch {
    return { title: "Post not found" };
  }
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;

  let post;
  try {
    post = await getPostBySlug(slug);
  } catch {
    notFound();
  }

  return (
    <div className="space-y-8 max-w-2xl">
      <Link
        href="/blog"
        className="inline-flex items-center gap-1 text-xs font-mono text-terminal-muted hover:text-retro transition-colors"
      >
        ← //back
      </Link>

      <div className="space-y-3">
        <p className="comment-label text-xs">{"//post"}</p>
        <h1 className="text-2xl md:text-3xl font-mono font-bold text-retro leading-tight tracking-tight">
          {post.title}
        </h1>
        <div className="flex items-center gap-4 flex-wrap">
          <span className="text-xs font-mono text-terminal-muted">
            {new Date(post.date).toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
              timeZone: "UTC",
            })}
          </span>
          <span className="text-terminal-border">|</span>
          <span className="text-xs font-mono text-terminal-muted">
            {post.readTime}
          </span>
          <div className="flex flex-wrap gap-1.5">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="border border-terminal-border text-xs font-mono text-retro/60 px-1.5 py-0.5 rounded-sm"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="section-divider" />

      <article className="prose max-w-none font-sans prose-headings:font-mono prose-h2:text-xl prose-h3:text-lg prose-figcaption:font-mono prose-figcaption:text-xs">
        <MDXRemote
          source={post.content}
          options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }}
          components={{
            Diagram,
            table: (props) => (
              <div>
                <p className="sm:hidden !mb-0 text-xs text-terminal-muted">scroll →</p>
                <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Table">
                  <table className="min-w-[560px]" {...props} />
                </div>
              </div>
            ),
          }}
        />
      </article>

      <div className="section-divider" />

      <Link
        href="/blog"
        className="inline-flex items-center gap-1 text-xs font-mono text-terminal-muted hover:text-retro transition-colors"
      >
        ← //all-posts
      </Link>
    </div>
  );
}
