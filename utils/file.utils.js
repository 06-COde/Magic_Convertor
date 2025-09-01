import path from "path";

/**
 * Checks and returns file extension in lowercase.
 * Example: "/abc/xyz/file.zip" → ".zip"
 */
export const checkFileExtension = (filePath) => {
  return path.extname(filePath).toLowerCase();
};
