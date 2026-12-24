import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "../../../../lib/auth";
import { deleteBlog, updateBlog } from "../../../../lib/blogs";
import { sanitizeArticleHtml } from "../../../../lib/sanitize-html";

export async function PATCH(request, { params }) {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await request.json();
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const excerpt = typeof body.excerpt === "string" ? body.excerpt.trim() : "";
    const content = typeof body.content === "string" ? body.content.trim() : "";
    if (!title || !excerpt || !content) return NextResponse.json({ error: "Title, excerpt, and content are required." }, { status: 400 });
    if (title.length > 160 || excerpt.length > 300 || content.length > 50000) return NextResponse.json({ error: "One or more fields exceed the allowed length." }, { status: 400 });
    const blog = await updateBlog((await params).id, {
      title,
      excerpt,
      content: sanitizeArticleHtml(content),
      status: body.status === "Draft" ? "Draft" : "Published",
      coverImage: typeof body.coverImage === "string" ? body.coverImage.slice(0, 500) : "",
    });
    if (!blog) return NextResponse.json({ error: "Blog not found." }, { status: 404 });
    return NextResponse.json({ blog });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Unable to update the blog." }, { status: 500 });
  }
}

export async function DELETE(_request, { params }) {
  if (!(await isAdminAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const deleted = await deleteBlog((await params).id);
  if (!deleted) return NextResponse.json({ error: "Blog not found." }, { status: 404 });
  return NextResponse.json({ deleted: true });
}
