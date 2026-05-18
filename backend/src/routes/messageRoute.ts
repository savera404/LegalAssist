import express from "express"
import { sendMessage, getMessages, editMessage, deleteMessage } from "../controllers/messageController";
import { protect } from "../controllers/authController";
import { upload } from "../middleware/multerMiddleware";

const router = express.Router()

router.post("/", protect, upload.single('attachment'), sendMessage);


router.get("/:consultationId", protect, getMessages);

router.patch("/edit", protect, editMessage);
router.delete("/delete", protect, deleteMessage);


export default router;