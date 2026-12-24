import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "reviews.json");
let writeQueue = Promise.resolve();

export async function readReviews() {
  try {
    const raw = await readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) throw new Error("Review data must be an array.");
    return parsed;
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
}

async function writeReviewsAtomically(reviews) {
  await mkdir(DATA_DIR, { recursive: true });
  const tempFile = `${DATA_FILE}.${process.pid}.${Date.now()}.tmp`;
  await writeFile(tempFile, JSON.stringify(reviews, null, 2), "utf8");
  await rename(tempFile, DATA_FILE);
}

export async function createReview(input) {
  const result = writeQueue.then(async () => {
    const reviews = await readReviews();
    const review = {
      id: `REV-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
      name: input.name,
      rating: input.rating,
      text: input.text,
      status: "Pending",
      submittedAt: new Date().toISOString(),
    };
    await writeReviewsAtomically([review, ...reviews]);
    return review;
  });
  writeQueue = result.catch(() => undefined);
  return result;
}

export async function updateReviewStatus(id, status) {
  const result = writeQueue.then(async () => {
    const reviews = await readReviews();
    let found = false;
    const updated = reviews.map((review) => {
      if (review.id !== id) return review;
      found = true;
      return { ...review, status };
    });
    if (!found) return null;
    await writeReviewsAtomically(updated);
    return updated.find((review) => review.id === id);
  });
  writeQueue = result.catch(() => undefined);
  return result;
}

export async function deleteReview(id) {
  const result = writeQueue.then(async () => {
    const reviews = await readReviews();
    const filtered = reviews.filter((review) => review.id !== id);
    if (filtered.length === reviews.length) return false;
    await writeReviewsAtomically(filtered);
    return true;
  });
  writeQueue = result.catch(() => undefined);
  return result;
}
