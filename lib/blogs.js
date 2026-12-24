import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "blogs.json");
let writeQueue = Promise.resolve();

export async function readBlogs() {
  try {
    const raw = await readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
}

async function writeBlogsAtomically(blogs) {
  await mkdir(DATA_DIR, { recursive: true });
  const tempFile = `${DATA_FILE}.${process.pid}.${Date.now()}.tmp`;
  await writeFile(tempFile, JSON.stringify(blogs, null, 2), "utf8");
  await rename(tempFile, DATA_FILE);
}

function slugify(value) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
}

export async function createBlog(input) {
  const result = writeQueue.then(async () => {
    const blogs = await readBlogs();
    let slug = slugify(input.title) || `post-${Date.now().toString(36)}`;
    if (blogs.some((blog) => blog.slug === slug)) slug = `${slug}-${Date.now().toString(36)}`;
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
    await writeBlogsAtomically([blog, ...blogs]);
    return blog;
  });
  writeQueue = result.catch(() => undefined);
  return result;
}

export async function updateBlog(id, input) {
  const result = writeQueue.then(async () => {
    const blogs = await readBlogs();
    let found = false;
    const updated = blogs.map((blog) => {
      if (blog.id !== id) return blog;
      found = true;
      let slug = slugify(input.title) || blog.slug;
      if (slug !== blog.slug && blogs.some((item) => item.slug === slug && item.id !== id)) slug = `${slug}-${Date.now().toString(36)}`;
      return {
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
    });
    if (!found) return null;
    await writeBlogsAtomically(updated);
    return updated.find((blog) => blog.id === id);
  });
  writeQueue = result.catch(() => undefined);
  return result;
}

export async function deleteBlog(id) {
  const result = writeQueue.then(async () => {
    const blogs = await readBlogs();
    const filtered = blogs.filter((blog) => blog.id !== id);
    if (filtered.length === blogs.length) return false;
    await writeBlogsAtomically(filtered);
    return true;
  });
  writeQueue = result.catch(() => undefined);
  return result;
}
