import Link from "next/link";
import { readBlogs } from "../../lib/blogs";

export const metadata = { title: "Study Articles | ExamGuard" };
export const dynamic = "force-dynamic";

export default async function BlogIndex() {
  const blogs = (await readBlogs()).filter((blog) => blog.status === "Published").sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
  return (
    <main>
      <header className="site-header"><Link className="brand" href="/"><img src="/assets/img/Examguard-logo.webp" alt="" /><span><strong>ExamGuard</strong><small>Study articles</small></span></Link><nav aria-label="Primary navigation"><Link href="/">Home</Link><Link href="/#how-it-works">How It Works</Link><Link href="/#services">Services</Link><Link href="/past-work">Past Work</Link><Link href="/quote">Contact</Link><Link href="/#about">About</Link><Link href="/blog">Resources</Link><Link href="/learning-materials">Learning Materials</Link></nav><Link className="button button-primary" href="/quote">Get a quote</Link></header>
      <section className="blog-index"><div className="section-heading"><p className="eyebrow">From the study desk</p><h1>ExamGuard articles</h1></div>{blogs.length ? <div className="blog-grid">{blogs.map((blog) => <article className="blog-card" key={blog.id}>{blog.coverImage && <img src={blog.coverImage} alt="" />}<div><small>{blog.publishedAt ? new Date(blog.publishedAt).toLocaleDateString() : ""}</small><h2><Link href={`/blog/${blog.slug}`}>{blog.title}</Link></h2><p>{blog.excerpt}</p><Link className="text-link" href={`/blog/${blog.slug}`}>Read article &rarr;</Link></div></article>)}</div> : <div className="empty-state"><h2>New articles are on the way</h2><p>Check back for practical study guidance from ExamGuard.</p></div>}</section>
    </main>
  );
}
