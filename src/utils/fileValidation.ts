const MB = 1024 * 1024;
const MAX_FILE_SIZE_BYTES = Number(import.meta.env.VITE_MAX_UPLOAD_MB ?? 25) * MB;

const BLOCKED_EXTENSIONS = new Set(["exe", "bat", "cmd", "sh", "msi"]);
const ALLOWED_EXTENSIONS = new Set([
  "png",
  "jpg",
  "jpeg",
  "gif",
  "webp",
  "pdf",
  "txt",
  "csv",
  "doc",
  "docx",
  "xls",
  "xlsx",
  "ppt",
  "pptx",
  "mp3",
  "wav",
  "ogg",
  "mp4",
  "mov",
  "webm",
  "zip",
]);

const ALLOWED_MIME_PREFIXES = ["image/", "audio/", "video/"];
const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "text/plain",
  "text/csv",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "application/zip",
]);

const getExtension = (fileName: string): string => {
  const parts = fileName.toLowerCase().split(".");
  return parts.length > 1 ? parts[parts.length - 1] : "";
};

export const validateFileForUpload = (file: File): { valid: true } | { valid: false; reason: string } => {
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return { valid: false, reason: "Arquivo muito grande." };
  }

  const extension = getExtension(file.name);
  if (BLOCKED_EXTENSIONS.has(extension)) {
    return { valid: false, reason: "Tipo de arquivo nao permitido." };
  }

  const mimeType = file.type?.toLowerCase() ?? "";
  const mimeAllowed = ALLOWED_MIME_PREFIXES.some((prefix) => mimeType.startsWith(prefix)) || ALLOWED_MIME_TYPES.has(mimeType);
  if (!mimeAllowed && !ALLOWED_EXTENSIONS.has(extension)) {
    return { valid: false, reason: "Tipo de arquivo nao permitido." };
  }

  return { valid: true };
};
