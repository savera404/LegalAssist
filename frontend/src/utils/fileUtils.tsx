export const getFileUrl = (filename: string): string => {
  if (!filename) return "";

  // already full URL
  if (filename.startsWith("http")) return filename;

  const cleanFilename = filename.split(/[\/\\]/).pop() || filename;

  const baseUrl =
    process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

  return `${baseUrl}/uploads/${cleanFilename}`;
};

export const getFileName = (file: string): string => {
  return file.split(/[\/\\]/).pop() || file;
};

export const getFileExtension = (file: string): string => {
  return file.split(".").pop()?.toLowerCase() || "";
};

export const isImageFile = (file: string): boolean => {
  const ext = getFileExtension(file);

  return ["jpg", "jpeg", "png", "webp", "gif"].includes(ext);
};

export const isPdfFile = (file: string): boolean => {
  return getFileExtension(file) === "pdf";
};

export const isWordFile = (file: string): boolean => {
  const ext = getFileExtension(file);

  return ["doc", "docx"].includes(ext);
};
