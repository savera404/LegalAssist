import express from "express";
import {
  addSubClause,
  createLaw,
  deleteLaw,
  deleteSubClause,
  getAllLaws,
  getLawsBySubCategory,
  updateLaw,
  updateSubClause,
} from "../controllers/lawController";
import { isAdmin, protect } from "../controllers/authController";

const router = express.Router();

router.route("/").post(protect, isAdmin, createLaw).get(getAllLaws);
router.route("/:lawId").patch(protect, isAdmin, updateLaw).delete(protect, isAdmin, deleteLaw);
//add, update and delete subClause of a clause
router.route("/:lawId/subclauses").post(protect, isAdmin, addSubClause).patch(protect, isAdmin, updateSubClause).delete(protect, isAdmin, deleteSubClause);
router.route("/subCategories/:subCategoryId").get(getLawsBySubCategory);

export default router;
