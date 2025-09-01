import fs from "fs";
import unzipper from "unzipper";

/**
 * Extracts a ZIP file to given destination
 * @param {string} zipPath - Path to the zip file
 * @param {string} extractPath - Destination folder
 */
export const unzipFileStream = async (zipPath, extractPath) => {
  return new Promise((resolve, reject) => {
    fs.createReadStream(zipPath)
      .pipe(unzipper.Extract({ path: extractPath }))
      .on("close", resolve) // resolve after extraction finishes
      .on("error", reject);
  });
};
