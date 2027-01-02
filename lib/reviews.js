import { ensureDatabaseSchema, getDatabase } from "./database";

function mapReview(row) {
  return {
    id: row.id,
    name: row.name,
    rating: row.rating,
    text: row.text,
    status: row.status,
    submittedAt: row.submitted_at,
  };
}

export async function readReviews() {
  const sql = getDatabase();
  await ensureDatabaseSchema(sql);
  const rows = await sql`SELECT * FROM reviews ORDER BY submitted_at DESC`;
  return rows.map(mapReview);
}

export async function createReview(input) {
  const sql = getDatabase();
  await ensureDatabaseSchema(sql);
  const review = {
    id: `REV-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
    name: input.name,
    rating: input.rating,
    text: input.text,
    status: "Pending",
    submittedAt: new Date().toISOString(),
  };
  const [row] = await sql`
    INSERT INTO reviews (id, name, rating, text, status, submitted_at)
    VALUES (${review.id}, ${review.name}, ${review.rating}, ${review.text}, ${review.status}, ${review.submittedAt})
    RETURNING *
  `;
  return mapReview(row);
}

export async function updateReviewStatus(id, status) {
  const sql = getDatabase();
  await ensureDatabaseSchema(sql);
  const [row] = await sql`
    UPDATE reviews SET status = ${status} WHERE id = ${id} RETURNING *
  `;
  return row ? mapReview(row) : null;
}

export async function deleteReview(id) {
  const sql = getDatabase();
  await ensureDatabaseSchema(sql);
  const deleted = await sql`DELETE FROM reviews WHERE id = ${id} RETURNING id`;
  return deleted.length > 0;
}
