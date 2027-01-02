import { ensureDatabaseSchema, getDatabase } from "./database";

function mapBlog(row) {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt,
    content: row.content,
    status: row.status,
    coverImage: row.cover_image,
    publishedAt: row.published_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function readBlogs() {
  const sql = getDatabase();
  await ensureDatabaseSchema(sql);
  const rows = await sql`SELECT * FROM blogs ORDER BY created_at DESC`;
  return rows.map(mapBlog);
}

function slugify(value) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
}

export async function createBlog(input) {
  const sql = getDatabase();
  await ensureDatabaseSchema(sql);
  let slug = slugify(input.title) || `post-${Date.now().toString(36)}`;
  const [existing] = await sql`SELECT id FROM blogs WHERE slug = ${slug} LIMIT 1`;
  if (existing) slug = `${slug}-${Date.now().toString(36)}`;
  const blog = {
    id: `BLOG-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`,
    title: input.title,
    slug,
    excerpt: input.excerpt,
    content: input.content,
    status: input.status,
    coverImage: input.coverImage || "",
    publishedAt: input.status === "Published" ? new Date().toISOString() : "",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  await sql`
    INSERT INTO blogs (id, title, slug, excerpt, content, status, cover_image, published_at, created_at, updated_at)
    VALUES (${blog.id}, ${blog.title}, ${blog.slug}, ${blog.excerpt}, ${blog.content}, ${blog.status},
      ${blog.coverImage}, ${blog.publishedAt}, ${blog.createdAt}, ${blog.updatedAt})
  `;
  return blog;
}

export async function updateBlog(id, input) {
  if (!/^[A-Za-z0-9_-]+$/.test(id)) return null;
  const sql = getDatabase();
  await ensureDatabaseSchema(sql);
  const [row] = await sql`SELECT * FROM blogs WHERE id = ${id}`;
  if (!row) return null;
  const blog = mapBlog(row);
  let slug = slugify(input.title) || blog.slug;
  if (slug !== blog.slug) {
    const [existing] = await sql`SELECT id FROM blogs WHERE slug = ${slug} AND id <> ${id} LIMIT 1`;
    if (existing) slug = `${slug}-${Date.now().toString(36)}`;
  }
  const updated = {
    ...blog,
    title: input.title,
    slug,
    excerpt: input.excerpt,
    content: input.content,
    status: input.status,
    coverImage: input.coverImage || "",
    publishedAt: input.status === "Published" ? (blog.publishedAt || new Date().toISOString()) : "",
    updatedAt: new Date().toISOString(),
  };
  const [updatedRow] = await sql`
    UPDATE blogs
    SET title = ${updated.title}, slug = ${updated.slug}, excerpt = ${updated.excerpt},
      content = ${updated.content}, status = ${updated.status}, cover_image = ${updated.coverImage},
      published_at = ${updated.publishedAt}, updated_at = ${updated.updatedAt}
    WHERE id = ${id}
    RETURNING *
  `;
  return updatedRow ? mapBlog(updatedRow) : null;
}

export async function deleteBlog(id) {
  if (!/^[A-Za-z0-9_-]+$/.test(id)) return false;
  const sql = getDatabase();
  await ensureDatabaseSchema(sql);
  const deleted = await sql`DELETE FROM blogs WHERE id = ${id} RETURNING id`;
  return deleted.length > 0;
}
