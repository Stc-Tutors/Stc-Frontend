import Link from "next/link";
import { formatDate } from "@/lib/datetime";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SHARE_IMAGE } from "@/lib/share-image";
import { GetBlogPostBySlugAction } from "@/reads/content";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const [res] = await GetBlogPostBySlugAction(slug);
  const post = res?.data;
  if (!post) return {};

  return {
    title: post.seoTitle || post.title,
    description: post.seoDescription || post.excerpt,
    openGraph: {
      title: post.seoTitle || post.title,
      description: post.seoDescription || post.excerpt,
      type: "article",
      siteName: "STC Tutors",
      images: [post.coverImageUrl || SHARE_IMAGE],
    },
    twitter: { card: "summary_large_image", images: [post.coverImageUrl || SHARE_IMAGE] },
  };
}

export default async function BlogPostPage({ params }: { params: Params }) {
  const { slug } = await params;
  const [res] = await GetBlogPostBySlugAction(slug);
  const post = res?.data;

  if (!post) notFound();

  return (
    <main className="max-w-3xl mx-auto px-6 py-16">
      <Link href="/blog" className="text-sm text-stc-accent hover:underline">
        &larr; Back to blog
      </Link>

      {post.coverImageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={post.coverImageUrl} alt={post.title} className="w-full h-72 object-cover rounded-xl mt-6" />
      )}

      <h1 className="text-3xl font-bold text-stc-ink mt-6">{post.title}</h1>
      <p className="text-sm text-stc-muted mt-2">
        {post.author && <>{post.author} · </>}
        {post.publishedAt && formatDate(post.publishedAt)}
      </p>

      <div className="prose max-w-none mt-8 whitespace-pre-wrap text-stc-muted leading-relaxed">{post.body}</div>
    </main>
  );
}
