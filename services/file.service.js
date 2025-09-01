import fs from "fs";
import path from "path";
import zlib from "zlib";
import XLSX from "xlsx";

import { checkFileExtension } from "../utils/file.utils.js";
import { downloadFileStream } from "../streams/download.stream.js";
import { unzipFileStream } from "../streams/unzip.streams.js";

const __dirname = path.resolve();

export const handleFileProcess = async (fileUrl) => {
  try {
    // Ensure downloads folder exists
    const downloadsDir = path.join(__dirname, "downloads");
    if (!fs.existsSync(downloadsDir)) {
      fs.mkdirSync(downloadsDir, { recursive: true });
    }

    // Always download into temp file
    const downloadPath = path.join(downloadsDir, "file.tmp");
    await downloadFileStream(fileUrl, downloadPath);

    // Process recursively
    const finalData = await processFile(downloadPath);

    // Save Excel
    const excelPath = path.join(downloadsDir, "output.xlsx");
    saveToExcel(finalData, excelPath);

    return excelPath;
  } catch (err) {
    console.error("❌ Error in handleFileProcess:", err.message);
    throw err;
  }
};

// Recursive processor
const processFile = async (filePath) => {
  const ext = checkFileExtension(filePath);

  if (ext === ".zip") {
    console.log("📦 Extracting zip:", filePath);

    const extractPath = path.join(path.dirname(filePath), Date.now().toString());
    await unzipFileStream(filePath, extractPath);

    const files = fs.readdirSync(extractPath);
    if (files.length === 0) throw new Error("Zip is empty");

    // Process first file inside zip
    const nextFile = path.join(extractPath, files[0]);
    return processFile(nextFile);

  } else if (ext === ".gz") {
    console.log("🗜️ Checking gz file:", filePath);

    // Check magic number
    const fd = fs.openSync(filePath, "r");
    const buffer = Buffer.alloc(2);
    fs.readSync(fd, buffer, 0, 2, 0);
    fs.closeSync(fd);

    const isGzip = buffer[0] === 0x1f && buffer[1] === 0x8b;

    if (!isGzip) {
      console.log("⚠️ Not a real gzip, treating as plain text");
      const data = fs.readFileSync(filePath, "utf8");
      return parseCsvText(data);
    }

    console.log("🗜️ Decompressing real gz:", filePath);
    const outputPath = filePath.replace(/\.gz$/, "");
    const input = fs.createReadStream(filePath);
    const output = fs.createWriteStream(outputPath);

    await new Promise((resolve, reject) => {
      input.pipe(zlib.createGunzip()).pipe(output)
        .on("finish", resolve)
        .on("error", reject);
    });

    return processFile(outputPath);

  } else if (ext === ".csv" || ext === ".txt") {
    console.log("📄 Reading final file:", filePath);
    const data = fs.readFileSync(filePath, "utf8");
    return parseCsvText(data);

  } else {
    console.log("📂 Unknown extension, trying plain text:", filePath);
    const data = fs.readFileSync(filePath, "utf8");
    return parseCsvText(data);
  }
};

// Convert raw CSV/text into array of arrays
const parseCsvText = (text) => {
  return text
    .split("\n")
    .filter((line) => line.trim().length > 0)
    .map((line) => line.split("\t").length > 1 ? line.split("\t") : line.split(","));
};

// Save array data to Excel
const saveToExcel = (data, outputPath) => {
  if (!Array.isArray(data) || data.length === 0) {
    throw new Error("No valid data to write to Excel");
  }

  const worksheet = XLSX.utils.aoa_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");
  XLSX.writeFile(workbook, outputPath);

  console.log("✅ Excel file saved:", outputPath);
};
