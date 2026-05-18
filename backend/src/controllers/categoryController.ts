import { Request, Response, NextFunction } from "express";
import { Category } from "../models/categoryModel";
import asyncErrorHandler from "../utils/asyncErrorHandler";
import { CustomError } from "../utils/customError";

// Create New Category

export const createCategory = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { name, description } = req.body;
    console.log("Received category creation request:", { name, description });

    // Validate input
    if (!name || name.trim() === "") {
      return next(new CustomError("Category name is required", 400));
    }

    // Check for existing category
    const existing = await Category.findOne({ name: name.trim() });
    if (existing) {
      return next(new CustomError("Category with this name already exists", 400));
    }

    // Create and save new category
    const newCategory = await Category.create({ name: name.trim(), description });
    console.log("Created category:", newCategory);
    res.status(201).json({
      success: true,
      message: "Category created successfully",
      category: newCategory,
    });
  }
);

// Get All Categories
export const getAllcategories = asyncErrorHandler(async (_req: Request, res: Response, next: NextFunction) => {
  const categories = await Category.find().lean().select("_id name slug description");
  if(!categories || categories.length === 0){
    return next(new CustomError("No categories found", 404));
  }
  res.status(200).json({
    success: true,
    categories,
  });
});

// Update Category
export const updateCategory = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;
    const { name, description } = req.body;

    // Validate input
    if (!name || name.trim() === "") {
      return next(new CustomError("Category name is required", 400));
    }

    // Check if category exists
    const category = await Category.findById(id);
    if (!category) {
      return next(new CustomError("Category not found", 404));
    }

    // Check for duplicate name (excluding current category)
    if (name.trim() !== category.name) {
      const existing = await Category.findOne({ name: name.trim() });
      if (existing) {
        return next(new CustomError("Category with this name already exists", 400));
      }
    }

    // Update category
    const updated = await Category.findByIdAndUpdate(
      id,
      { name: name.trim(), description },
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: "Category updated successfully",
      category: updated,
    });
  }
);

// Delete Category
export const deleteCategory = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;

    // Check if category exists
    const category = await Category.findById(id);
    if (!category) {
      return next(new CustomError("Category not found", 404));
    }

    // Delete category
    await Category.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "Category deleted successfully",
    });
  }
);
