import express from "express";
import { getRiskHistory } from "../controllers/riskHistoryController.js";

const router = express.Router();

// Get risk history
router.get("/", getRiskHistory);

export default router;