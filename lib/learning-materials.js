import { randomUUID } from "node:crypto";
import { deleteStoredFile, saveStoredFile } from "./media";
import { ensureDatabaseSchema, getDatabase } from "./database";

export const MAX_LEARNING_MATERIAL_BYTES = 5 * 1024 * 1024;

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const FILE_TYPES = new Map([
  [".pdf", {
    contentType: "application/pdf",
    hasSignature: (bytes) => bytes.toString("ascii", 0, 5) === "%PDF-",
  }],
  [".docx", {
    contentType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    hasSignature: (bytes) => bytes.subarray(0, 4).equals(Buffer.from([0x50, 0x4b, 0x03, 0x04])),
  }],
  [".jpg", {
    contentType: "image/jpeg",
    hasSignature: (bytes) => bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff,
  }],
  [".jpeg", {
    contentType: "image/jpeg",
    hasSignature: (bytes) => bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff,
  }],
  [".png", {
    contentType: "image/png",
    hasSignature: (bytes) => bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  }],
  [".webp", {
    contentType: "image/webp",
    hasSignature: (bytes) => bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP",
  }],
  [".gif", {
    contentType: "image/gif",
    hasSignature: (bytes) => ["GIF87a", "GIF89a"].includes(bytes.toString("ascii", 0, 6)),
  }],
]);

export class InvalidLearningMaterialError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.name = "InvalidLearningMaterialError";
    this.status = status;
  }
}

function mapMaterial(row) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    fileName: row.file_name,
    contentType: row.content_type,
    size: row.size,
    createdAt: row.created_at,
    fileUrl: `/api/learning-materials/${row.id}/file`,
  };
}

function sanitizeFileName(name) {
  return name.replace(/[\\/\u0000-\u001f\u007f]/g, "_").trim().slice(0, 180) || "learning-material";
}

function validateFile(file) {
  if (!file || typeof file.arrayBuffer !== "function") {
    throw new InvalidLearningMaterialError("Choose an image, DOCX, or PDF file.");
  }

  const originalName = typeof file.name === "string" ? file.name : "";
  const extension = originalName.slice(originalName.lastIndexOf(".")).toLowerCase();
  const fileType = FILE_TYPES.get(extension);
  if (!fileType) {
    throw new InvalidLearningMaterialError("Use a JPEG, PNG, WebP, GIF, DOCX, or PDF file.");
  }
  if (file.size < 1 || file.size > MAX_LEARNING_MATERIAL_BYTES) {
    throw new InvalidLearningMaterialError("Files must be between 1 byte and 5 MB.", 413);
  }
  if (file.type && file.type !== fileType.contentType) {
    throw new InvalidLearningMaterialError("The uploaded file type does not match its filename.");
  }

  return fileType;
}

export async function readLearningMaterials() {
  const sql = getDatabase();
  await ensureDatabaseSchema(sql);
  const rows = await sql`
    SELECT material.id, material.title, material.description, material.file_name,
      material.content_type, material.size, material.created_at
    FROM learning_materials AS material
    JOIN stored_files AS file ON file.id = material.file_id
    WHERE file.is_public = TRUE
    ORDER BY material.created_at DESC
  `;
  return rows.map(mapMaterial);
}

export async function createLearningMaterial({ title, description, file }) {
  const normalizedTitle = typeof title === "string" ? title.trim() : "";
  const normalizedDescription = typeof description === "string" ? description.trim() : "";
  if (!normalizedTitle || normalizedTitle.length > 160) {
    throw new InvalidLearningMaterialError("Enter a title of 1 to 160 characters.");
  }
  if (normalizedDescription.length > 1000) {
    throw new InvalidLearningMaterialError("Description must be 1,000 characters or fewer.");
  }

  const fileType = validateFile(file);
  const bytes = Buffer.from(await file.arrayBuffer());
  if (bytes.length < 1 || bytes.length > MAX_LEARNING_MATERIAL_BYTES) {
    throw new InvalidLearningMaterialError("Files must be between 1 byte and 5 MB.", 413);
  }
  if (!fileType.hasSignature(bytes)) {
    throw new InvalidLearningMaterialError("The uploaded file does not match its file type.");
  }

  const sql = getDatabase();
  await ensureDatabaseSchema(sql);
  const id = randomUUID();
  const storedFile = await saveStoredFile({
    bytes,
    contentType: fileType.contentType,
    name: sanitizeFileName(file.name),
    isPublic: true,
  });

  try {
    const [row] = await sql`
      INSERT INTO learning_materials (
        id, title, description, file_id, file_name, content_type, size, created_at
      )
      VALUES (
        ${id}, ${normalizedTitle}, ${normalizedDescription}, ${storedFile.id},
        ${sanitizeFileName(file.name)}, ${fileType.contentType}, ${bytes.length},
        ${new Date().toISOString()}
      )
      RETURNING *
    `;
    return mapMaterial(row);
  } catch (error) {
    try {
      await deleteStoredFile(storedFile.id);
    } catch (cleanupError) {
      console.error("Unable to remove the uploaded file after saving its details failed.", cleanupError);
    }
    throw error;
  }
}

export async function readLearningMaterialFile(id) {
  if (typeof id !== "string" || !UUID_PATTERN.test(id)) return null;
  const sql = getDatabase();
  await ensureDatabaseSchema(sql);
  const [row] = await sql`
    SELECT file.content_type, file.file_name, file.data_base64, file.size
    FROM learning_materials AS material
    JOIN stored_files AS file ON file.id = material.file_id
    WHERE material.id = ${id} AND file.is_public = TRUE
  `;
  if (!row) return null;
  return {
    contentType: row.content_type,
    fileName: row.file_name,
    bytes: Buffer.from(row.data_base64, "base64"),
    size: row.size,
  };
}

export async function deleteLearningMaterial(id) {
  if (typeof id !== "string" || !UUID_PATTERN.test(id)) return false;
  const sql = getDatabase();
  await ensureDatabaseSchema(sql);
  const deleted = await sql`
    WITH deleted_material AS (
      DELETE FROM learning_materials WHERE id = ${id} RETURNING file_id
    ), deleted_file AS (
      DELETE FROM stored_files
      WHERE id = (SELECT file_id FROM deleted_material)
      RETURNING id
    )
    SELECT file_id FROM deleted_material
  `;
  return deleted.length > 0;
}
