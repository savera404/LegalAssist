import { CaseSchema } from "../models/caseModel";
import { Request, Response, NextFunction } from "express";
import asyncErrorHandler from "../utils/asyncErrorHandler";
import { CustomError } from "../utils/customError";

// Create New Case
export const createCase = asyncErrorHandler(async (req: Request, res: Response, next: NextFunction) => {
    console.log("Creating case with data:", req.body); // Debug log
    const {title, lawsCited, description, englishSummary, englishResult, urduSummary, urduResult, pdfUrl, subCategoryId} = req.body;
    if(!subCategoryId) {
        return next(new CustomError("SubCategory ID is required", 400));
    }
    if (!title || !lawsCited || !description || !englishSummary || !englishResult ) {
        return next(new CustomError("Missing required fields", 400));
    }
    const newCase = await CaseSchema.create({
        title,
        lawsCited,
        description,
        englishSummary,
        englishResult,
        urduSummary,
        urduResult,
        pdfUrl,
        subCategory: subCategoryId
    });
    res.status(201).json({
        success: true,
        case: newCase
    });
})

// Get Cases by SubCategory
export const getCasesBySubCategory = asyncErrorHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { subCategoryId } = req.params;
    if (!subCategoryId) {
        return next(new CustomError("SubCategory ID is required", 400));
    }
    const cases = await CaseSchema.find({ subCategory: subCategoryId }).lean();
    if (!cases || cases.length === 0) {
        return next(new CustomError("No cases found for this subcategory", 404));
    }
    res.status(200).json({
        success: true,
        cases
    });
})

// Get Case by ID
export const getCaseById = asyncErrorHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { caseId } = req.params;
    if (!caseId) {
        return next(new CustomError("Case ID is required", 400));
    }
    const caseData = await CaseSchema.findById(caseId).lean();
    if (!caseData) {
        return next(new CustomError("Case not found", 404));
    }
    res.status(200).json({
        success: true,
        case: caseData
    });
})

// Get All Cases
export const getAllCases = asyncErrorHandler(async (_req: Request, res: Response, next: NextFunction) => {
    const cases = await CaseSchema.find().lean();   
    if (!cases || cases.length === 0) {
        return next(new CustomError("No cases found", 404));
    }
    res.status(200).json({
        success: true,
        cases
    });
})

// Update Case
export const updateCase = asyncErrorHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { caseId } = req.params;  
    if (!caseId) {
        return next(new CustomError("Case ID is required", 400));
    }
    const {title, lawsCited, description, englishSummary, englishResult, urduSummary, urduResult, pdfUrl} = req.body;
    const updatedCase = await CaseSchema.findByIdAndUpdate(
        caseId, 
        { title, lawsCited, description, englishSummary, englishResult, urduSummary, urduResult, pdfUrl },
        { new: true, runValidators: true }
    ).lean();
    if (!updatedCase) {
        return next(new CustomError("Case not found", 404));
    }
    res.status(200).json({
        success: true,
        case: updatedCase
    }); 
})

// Delete Case  
export const deleteCase = asyncErrorHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { caseId } = req.params;  
    console.log(caseId)
    if (!caseId) {
        return next(new CustomError("Case ID is required", 400));
    }
    const deletedCase = await CaseSchema.findByIdAndDelete(caseId).lean();
    if (!deletedCase) {
        return next(new CustomError("Case not found", 404));
    }
    res.status(204).json({
        success: true,
        message: "Case deleted successfully"
    }); 
})