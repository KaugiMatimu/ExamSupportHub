import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

export const MAX_ORDER_ATTACHMENT_BYTES = 5 * 1024 * 1024;

const ATTACHMENTS_DIR = path.join(process.cwd(), ".data", "order-attachments");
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

export class InvalidOrderAttachmentError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.name = "InvalidOrderAttachmentError";
    this.status = status;
  }
}

function getAttachmentPath(id) {
  if (typeof id !== "string" || !UUID_PATTERN.test(id)) {
    throw new Error("Invalid order attachment identifier.");
  }
  return path.join(ATTACHMENTS_DIR, id);
}

function sanitizeOriginalName(name) {
  return name.replace(/[\\/\u0000-\u001f\u007f]/g, "_").trim().slice(0, 180) || "attachment";
}

export async function saveOrderAttachment(file) {
  const originalName = typeof file.name === "string" ? file.name : "";
  const extension = path.extname(originalName).toLowerCase();
  const fileType = FILE_TYPES.get(extension);
  if (!fileType) {
    throw new InvalidOrderAttachmentError("Choose a PDF, DOCX, JPEG, PNG, WebP, or GIF file.");
  }
  if (file.size < 1 || file.size > MAX_ORDER_ATTACHMENT_BYTES) {
    throw new InvalidOrderAttachmentError("Attachments must be between 1 byte and 5 MB.", 413);
  }
  if (file.type && file.type !== fileType.contentType) {
    throw new InvalidOrderAttachmentError("The uploaded file type does not match its filename.");
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  if (bytes.length < 1 || bytes.length > MAX_ORDER_ATTACHMENT_BYTES) {
    throw new InvalidOrderAttachmentError("Attachments must be between 1 byte and 5 MB.", 413);
  }
  if (!fileType.hasSignature(bytes)) {
    throw new InvalidOrderAttachmentError("The uploaded file does not match its file type.");
  }

  const id = randomUUID();
  await mkdir(ATTACHMENTS_DIR, { recursive: true });
  await writeFile(getAttachmentPath(id), bytes, { flag: "wx" });
  return {
    id,
    name: sanitizeOriginalName(originalName),
    contentType: fileType.contentType,
    size: bytes.length,
  };
}

export async function readOrderAttachment(id) {
  return readFile(getAttachmentPath(id));
}

export async function deleteOrderAttachment(id) {
  try {
    await unlink(getAttachmentPath(id));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
}
