import express from "express";
import {
  createCase,
  deleteCase,
  getAllCases,
  getCasesBySubCategory,
  updateCase,
} from "../controllers/caseController";
import { isAdmin, protect } from "../controllers/authController";

const router = express.Router();

router.route("/").post(protect, isAdmin, createCase).get(getAllCases);
router.route("/:caseId").patch(protect, isAdmin, updateCase).delete(protect, isAdmin, deleteCase);
router.route("/subCategories/:subCategoryId").get(getCasesBySubCategory);

export default router;
