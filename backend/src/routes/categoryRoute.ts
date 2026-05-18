import express from "express";
import { createCategory, getAllcategories, updateCategory, deleteCategory } from "../controllers/categoryController";
import { isAdmin, protect } from "../controllers/authController";
const router = express.Router();

router.route("/").post(protect, isAdmin, createCategory).get(getAllcategories);
router.route("/:id").patch(protect, isAdmin, updateCategory).delete(protect, isAdmin, deleteCategory);

export default router;
