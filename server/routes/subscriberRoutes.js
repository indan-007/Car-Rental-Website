import express from "express";
import {
  subscribe,
  unsubscribe,
  listSubscribers,
  deleteSubscriber,
} from "../controllers/subscriberController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.post("/subscribe", subscribe);
router.post("/unsubscribe", unsubscribe);
// admin-only listing
router.get("/", protect, listSubscribers);
// admin-only delete
router.delete("/:id", protect, deleteSubscriber);

export default router;
