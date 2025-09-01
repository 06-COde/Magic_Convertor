import path from "path";
import fs from "fs";
import { handleFileProcess } from "../services/file.service.js";

const __dirname = path.resolve();

export const processFileController = async (req, res) => {
  try {
    const { fileUrl } = req.body;
    if (!fileUrl) {
      return res.status(400).json({
        success: false,
        message: "❌ fileUrl is required",
      });
    }

    // Handle file processing
    const excelPath = await handleFileProcess(fileUrl);

    if (fs.existsSync(excelPath)) {
      // Instead of downloading, send JSON response
      return res.status(200).json({
        success: true,
        message: "✅ File processed successfully",
        file: {
          name: "output.xlsx",
          path: excelPath,
          size: fs.statSync(excelPath).size + " bytes",
          downloadUrl: `/api/files/download?file=output.xlsx`, // optional if you make a download route
        },
        timestamp: new Date(),
      });
    } else {
      return res.status(500).json({
        success: false,
        message: "❌ Excel file not generated",
      });
    }
  } catch (error) {
    console.error("❌ Error in file processing:", error.message);
    res.status(500).json({
      success: false,
      message: "Something went wrong while processing file",
      error: error.message,
    });
  }
};
