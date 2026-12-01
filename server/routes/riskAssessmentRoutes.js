import express from "express";
import { assessDestinationRisk } from "../controllers/riskAssessmentController.js";

const router = express.Router();

// GET destination risk assessment
router.get("/", assessDestinationRisk);

export default router;