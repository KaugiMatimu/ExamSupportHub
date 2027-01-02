import Link from "next/link";
import { notFound } from "next/navigation";
import { readBlogs } from "../../../lib/blogs";
import { sanitizeArticleHtml } from "../../../lib/sanitize-html";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const blog = (await readBlogs()).find((item) => item.slug === resolvedParams.slug && item.status === "Published");
  return blog ? { title: `${blog.title} | ExamGuard`, description: blog.excerpt } : { title: "Article | ExamGuard" };
}

export default async function BlogArticle({ params }) {
  const resolvedParams = await params;
  const blog = (await readBlogs()).find((item) => item.slug === resolvedParams.slug && item.status === "Published");
  if (!blog) notFound();
  return (
    <main>
      <header className="site-header"><Link className="brand" href="/"><img src="/assets/img/Examguard-logo.webp" alt="" /><span><strong>ExamGuard</strong><small>Study articles</small></span></Link><nav aria-label="Primary navigation"><Link href="/">Home</Link><Link href="/#how-it-works">How It Works</Link><Link href="/#services">Services</Link><Link href="/past-work">Past Work</Link><Link href="/quote">Contact</Link><Link href="/#about">About</Link><Link href="/blog">Resources</Link><Link href="/learning-materials">Learning Materials</Link></nav><Link className="button button-primary" href="/quote">Get a quote</Link></header>
      <article className="blog-article">{blog.coverImage && <img className="article-cover" src={blog.coverImage} alt="" />}<p className="eyebrow">Study guidance</p><h1>{blog.title}</h1>{blog.publishedAt && <p className="article-date">{new Date(blog.publishedAt).toLocaleDateString()}</p>}<p className="article-excerpt">{blog.excerpt}</p><div className="article-content" dangerouslySetInnerHTML={{ __html: sanitizeArticleHtml(blog.content) }} /><Link className="button button-primary" href="/quote">Discuss your study goals</Link></article>
    </main>
  );
}
