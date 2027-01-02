import { neon } from "@neondatabase/serverless";

let schemaPromise;

export function getDatabase() {
  const connectionString = process.env.DATABASE_URL
    || process.env.POSTGRES_URL
    || process.env.POSTGRES_PRISMA_URL
    || process.env.DATABASE_URL_UNPOOLED
    || process.env.POSTGRES_URL_NON_POOLING
    || buildConnectionStringFromParameters();
  if (!connectionString) {
    throw new Error("Database is not configured. Set a Neon connection URL or PGHOST, PGUSER, PGPASSWORD, and PGDATABASE in your environment.");
  }
  return neon(connectionString);
}

function buildConnectionStringFromParameters() {
  const host = process.env.PGHOST || process.env.POSTGRES_HOST || process.env.PGHOST_UNPOOLED;
  const user = process.env.PGUSER || process.env.POSTGRES_USER;
  const password = process.env.PGPASSWORD || process.env.POSTGRES_PASSWORD;
  const database = process.env.PGDATABASE || process.env.POSTGRES_DATABASE;

  if (!host || !user || !password || !database) return "";

  const credentials = `${encodeURIComponent(user)}:${encodeURIComponent(password)}`;
  const query = new URLSearchParams({ channel_binding: "require", sslmode: "require" });
  return `postgresql://${credentials}@${host}/${encodeURIComponent(database)}?${query}`;
}

export async function ensureDatabaseSchema(sql = getDatabase()) {
  if (!schemaPromise) {
    schemaPromise = Promise.all([
      sql`CREATE TABLE IF NOT EXISTS blogs (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        slug TEXT NOT NULL,
        excerpt TEXT NOT NULL,
        content TEXT NOT NULL,
        status TEXT NOT NULL,
        cover_image TEXT NOT NULL DEFAULT '',
        published_at TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )`,
      sql`CREATE TABLE IF NOT EXISTS stored_files (
        id TEXT PRIMARY KEY,
        content_type TEXT NOT NULL,
        file_name TEXT NOT NULL,
        data_base64 TEXT NOT NULL,
        size INTEGER NOT NULL,
        is_public BOOLEAN NOT NULL DEFAULT FALSE
      )`,
      sql`CREATE TABLE IF NOT EXISTS learning_materials (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        file_id TEXT NOT NULL UNIQUE,
        file_name TEXT NOT NULL,
        content_type TEXT NOT NULL,
        size INTEGER NOT NULL,
        created_at TEXT NOT NULL
      )`,
      sql`CREATE TABLE IF NOT EXISTS orders (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        phone TEXT NOT NULL,
        support_type TEXT NOT NULL,
        subject TEXT NOT NULL,
        deadline TEXT NOT NULL DEFAULT '',
        study_goal TEXT NOT NULL DEFAULT '',
        attachment_id TEXT,
        attachment_name TEXT,
        attachment_content_type TEXT,
        attachment_size INTEGER,
        status TEXT NOT NULL,
        created_at TEXT NOT NULL
      )`,
      sql`CREATE TABLE IF NOT EXISTS reviews (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        rating INTEGER NOT NULL,
        text TEXT NOT NULL,
        status TEXT NOT NULL,
        submitted_at TEXT NOT NULL
      )`,
    ]).catch((error) => {
      schemaPromise = undefined;
      throw error;
    });
  }
  await schemaPromise;
}
