import { readBlogs } from "../lib/blogs";

export const dynamic = "force-dynamic";

const publicPages = [
  "",
  "/quote",
  "/past-work",
  "/learning-materials",
  "/blog",
  "/terms",
  "/privacy",
];

export default async function sitemap() {
  const pages = publicPages.map((path) => ({
    url: `https://examguard.pro${path}`,
  }));

  let blogs = [];
  try {
    blogs = await readBlogs();
  } catch (error) {
    console.error("Unable to include published articles in the sitemap.", error);
  }

  return [
    ...pages,
    ...blogs
      .filter((blog) => blog.status === "Published" && blog.slug)
      .map((blog) => ({
        url: `https://examguard.pro/blog/${encodeURIComponent(blog.slug)}`,
        ...(blog.publishedAt && { lastModified: new Date(blog.publishedAt) }),
      })),
  ];
}