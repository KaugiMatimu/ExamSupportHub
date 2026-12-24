import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "../../../lib/auth";
import { createBlog, readBlogs } from "../../../lib/blogs";
import { sanitizeArticleHtml } from "../../../lib/sanitize-html";

function validate(body) {
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const excerpt = typeof body.excerpt === "string" ? body.excerpt.trim() : "";
  const content = typeof body.content === "string" ? body.content.trim() : "";
  const status = body.status === "Draft" ? "Draft" : "Published";
  const coverImage = typeof body.coverImage === "string" ? body.coverImage.trim().slice(0, 500) : "";
  if (!title || !excerpt || !content) return null;
  if (title.length > 160 || excerpt.length > 300 || content.length > 50000) return null;
  return { title, excerpt, content: sanitizeArticleHtml(content), status, coverImage };
}

export async function GET(request) {
  const isAdmin = await isAdminAuthenticated();
  const publicOnly = new URL(request.url).searchParams.get("published") === "true";
  if (!isAdmin && !publicOnly) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const blogs = await readBlogs();
  return NextResponse.json({ blogs: publicOnly ? blogs.filter((blog) => blog.status === "Published") : blogs });
}

export async function POST(request) {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await request.json();
    const input = validate(body);
    if (!input) return NextResponse.json({ error: "Title, excerpt, and content are required." }, { status: 400 });
    return NextResponse.json({ blog: await createBlog(input) }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Unable to save the blog." }, { status: 500 });
  }
}
