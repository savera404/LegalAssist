import { Request, Response, NextFunction } from "express";
import { SubCategory } from "../models/subCategoryModel";
import { Category } from "../models/categoryModel";
import asyncErrorHandler from "../utils/asyncErrorHandler";
import { CustomError } from "../utils/customError";

// Create New SubCategory
export const createSubCategory = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { categoryId } = req.params;
    const { name, description} = req.body;

    // Validate required fields
    if (!name || !categoryId) {
      return next(new CustomError("Name and category are required", 400));
    }

    // Check if category exists
    const existingCategory = await Category.findById(categoryId);
    if (!existingCategory) {
      return next(new CustomError("Invalid category ID", 404));
    }

    // Check if subcategory already exists under the same category
    const existingSubCategory = await SubCategory.findOne({
      name: name.trim(),
      category: categoryId,
    });
    if (existingSubCategory) {
      return next(
        new CustomError("Subcategory with this name already exists under this category", 400)
      );
    }

    // Create subcategory in one line
    const newSubCategory = await SubCategory.create({
      name: name.trim(),
      description,
      category: categoryId,
    });

    res.status(201).json({
      success: true,
      message: "Subcategory created successfully",
      subCategory: newSubCategory,
    });
  }
);

// Get SubCategories by Category ID
export const getSubCategoriesByCategory = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { categoryId } = req.params;
    console.log("Fetching subcategories for categoryId:", categoryId);

    // Check if category exists
    const existingCategory = await Category.findById(categoryId).lean();
    if (!existingCategory) {
      return next(new CustomError("Category not found", 404));
    }

    // Get subcategories for the category
    const subcategories = await SubCategory.find({ category: existingCategory._id }).lean();
    res.status(200).json({
      success: true,
      subcategories,
  });
  }
);

// Update SubCategory
export const updateSubCategory = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;
    const { name, description } = req.body;

    // Validate input
    if (!name || name.trim() === "") {
      return next(new CustomError("Subcategory name is required", 400));
    }

    // Check if subcategory exists
    const subCategory = await SubCategory.findById(id);
    if (!subCategory) {
      return next(new CustomError("Subcategory not found", 404));
    }

    // Check for duplicate name (excluding current subcategory)
    if (name.trim() !== subCategory.name) {
      const existing = await SubCategory.findOne({
        name: name.trim(),
        category: subCategory.category,
      });
      if (existing) {
        return next(new CustomError("Subcategory with this name already exists in this category", 400));
      }
    }

    // Update subcategory
    const updated = await SubCategory.findByIdAndUpdate(
      id,
      { name: name.trim(), description },
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: "Subcategory updated successfully",
      subCategory: updated,
    });
  }
);

// Delete SubCategory
export const deleteSubCategory = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;

    // Check if subcategory exists
    const subCategory = await SubCategory.findById(id);
    if (!subCategory) {
      return next(new CustomError("Subcategory not found", 404));
    }

    // Delete subcategory
    await SubCategory.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "Subcategory deleted successfully",
    });
  }
);
