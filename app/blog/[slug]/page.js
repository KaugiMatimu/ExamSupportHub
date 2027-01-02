import Link from "next/link";
import { notFound } from "next/navigation";
import SiteHeader from "../../components/SiteHeader";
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
      <SiteHeader subtitle="Study articles" />
      <article className="blog-article">{blog.coverImage && <img className="article-cover" src={blog.coverImage} alt="" />}<p className="eyebrow">Study guidance</p><h1>{blog.title}</h1>{blog.publishedAt && <p className="article-date">{new Date(blog.publishedAt).toLocaleDateString()}</p>}<p className="article-excerpt">{blog.excerpt}</p><div className="article-content" dangerouslySetInnerHTML={{ __html: sanitizeArticleHtml(blog.content) }} /><Link className="button button-primary" href="/quote">Discuss your study goals</Link></article>
    </main>
  );
}
