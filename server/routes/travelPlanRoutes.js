import express from "express";

import {
  getTravelPlans,
  addTravelPlan,
  updateTravelPlan,
  deleteTravelPlan
} from "../controllers/travelPlanController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// All travel plan routes require login
router.get("/", protect, getTravelPlans);
router.post("/", protect, addTravelPlan);
router.put("/:id", protect, updateTravelPlan);
router.delete("/:id", protect, deleteTravelPlan);

export default router;