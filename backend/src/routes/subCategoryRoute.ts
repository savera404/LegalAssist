import express from "express";
import { createSubCategory, getSubCategoriesByCategory, updateSubCategory, deleteSubCategory } from "../controllers/subcategoryController";
import { isAdmin, protect } from "../controllers/authController";

const router = express.Router();

// router.route("/").post(createSubCategory);
router.route("/:categoryId").get(getSubCategoriesByCategory).post(protect, isAdmin, createSubCategory);
router.route("/:id").patch(protect, isAdmin, updateSubCategory).delete(protect, isAdmin, deleteSubCategory);

export default router;
