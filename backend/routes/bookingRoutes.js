import express from "express";
import {
  bookSeat,
  cancelBooking,
  getAvailability,
  getHistory,
  getAllBookings,
} from "../controllers/bookingController.js";
const router = express.Router();

import { protectRoute } from "../middleware/auth.js";

router.post("/", protectRoute, bookSeat);
router.post("/cancel", protectRoute, cancelBooking);
router.get("/availability", protectRoute, getAvailability);
router.get("/history", protectRoute, getHistory);
router.get("/admin/all", protectRoute, getAllBookings);

export default router;
