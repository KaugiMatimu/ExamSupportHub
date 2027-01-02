import { randomUUID } from "node:crypto";
import { ensureDatabaseSchema, getDatabase } from "./database";

export async function saveStoredFile({ id = randomUUID(), bytes, contentType, name, isPublic = false }) {
  const sql = getDatabase();
  await ensureDatabaseSchema(sql);
  const dataBase64 = Buffer.from(bytes).toString("base64");
  await sql`
    INSERT INTO stored_files (id, content_type, file_name, data_base64, size, is_public)
    VALUES (${id}, ${contentType}, ${name}, ${dataBase64}, ${bytes.length}, ${isPublic})
  `;
  return { id, size: bytes.length };
}

export async function readStoredFile(id) {
  const sql = getDatabase();
  await ensureDatabaseSchema(sql);
  const [file] = await sql`
    SELECT content_type, file_name, data_base64, size
    FROM stored_files
    WHERE id = ${id}
  `;
  if (!file) return null;
  return {
    contentType: file.content_type,
    name: file.file_name,
    bytes: Buffer.from(file.data_base64, "base64"),
    size: file.size,
  };
}

export async function readPublicStoredFile(id) {
  const sql = getDatabase();
  await ensureDatabaseSchema(sql);
  const [file] = await sql`
    SELECT content_type, file_name, data_base64, size
    FROM stored_files
    WHERE id = ${id} AND is_public = TRUE
  `;
  if (!file) return null;
  return {
    contentType: file.content_type,
    name: file.file_name,
    bytes: Buffer.from(file.data_base64, "base64"),
    size: file.size,
  };
}

export async function deleteStoredFile(id) {
  const sql = getDatabase();
  await ensureDatabaseSchema(sql);
  await sql`DELETE FROM stored_files WHERE id = ${id}`;
}
