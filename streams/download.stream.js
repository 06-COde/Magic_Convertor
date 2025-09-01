import axios from "axios";
import fs from "fs";

/**
 * Downloads a file from URL and saves it to given destination
 * @param {string} url - File URL
 * @param {string} dest - Destination path
 */
export const downloadFileStream = async (url, dest) => {
  const writer = fs.createWriteStream(dest);

  const response = await axios({
    url,
    method: "GET",
    responseType: "stream",
  });

  return new Promise((resolve, reject) => {
    response.data.pipe(writer);
    writer.on("finish", resolve);
    writer.on("error", reject);
  });
};
