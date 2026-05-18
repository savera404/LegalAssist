import express from "express";
import { protect } from "../controllers/authController";
import {
  createPost,
  getAllPosts,
  getPostById,
  updatePost,
  deletePost,
  toggleLikePost,
  getAllPostsByUserId,
  getPostsByUserId
} from "../controllers/postController";

import { upload } from "../middleware/multerMiddleware";

const router = express.Router();

router.route("/").post(protect, upload.array("images", 5), createPost).get(protect, getAllPosts);
router.route("/user").get(protect, getAllPostsByUserId);
router.route("/user/:userId").get(protect, getPostsByUserId);
router.route("/:postId").get(protect, getPostById).patch(protect,  updatePost).delete(protect, deletePost);

// POST /api/posts/:postId/like - Toggle like on a post
router.route("/:postId/like").post(protect, toggleLikePost);

export default router;