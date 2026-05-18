import express from "express";
import { protect } from "../controllers/authController";
import {addComment, getCommentsByPost, updateComment, deleteComment} from "../controllers/commentController";

const router = express.Router();

// Get and create comments for a specific post
router.route("/post/:postId").post(protect, addComment).get(getCommentsByPost);

// Update and delete specific comments
router.route("/:commentId").put(protect, updateComment).delete(protect, deleteComment);

export default router;