import express from "express";
import { processFileController } from "../controllers/file.controller.js";

const router = express.Router();


router.post("/process", processFileController);

export default router;
