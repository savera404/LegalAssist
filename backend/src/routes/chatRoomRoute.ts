import express from "express";
import { blockClient, getChatRoom, unblockClient } from "../controllers/chatRoomController";
import { protect } from "../controllers/authController";

const router = express.Router();

router.route("/block").post(protect, blockClient);
router.route("/unblock").post(protect, unblockClient);
router.route("/:chatRoomId").get(protect, getChatRoom);

export default router;
