import { Request, Response, NextFunction } from "express";
import { Law } from "../models/lawsModel";
import { SubCategory } from "../models/subCategoryModel";
import asyncErrorHandler from "../utils/asyncErrorHandler";
import { CustomError } from "../utils/customError";

// Create a New Law
export const createLaw = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const {
      actName,
      clauseNumber,
      title,
      subCategory,
      subClauses,
    } = req.body;

    // ✅ Validate required fields
    if (!actName || !title || !subCategory) {
      return next(new CustomError("Act name, title, and subCategory are required", 400));
    }

    // ✅ Check if SubCategory exists
    const existingSubCategory = await SubCategory.findById(subCategory);
    if (!existingSubCategory) {
      return next(new CustomError("Invalid subCategory ID", 404));
    }

    // ✅ Check if law with same title and subCategory already exists
    const existingLaw = await Law.findOne({ title: title.trim(), subCategory });
    if (existingLaw) {
      return next(new CustomError("A law with this title already exists in this subcategory", 400));
    }

    // ✅ Create law (in one line)
    const newLaw = await Law.create({
      actName: actName.trim(),
      clauseNumber,
      title: title.trim(),
      subCategory,
      subClauses: subClauses || [],
    });

    res.status(201).json({
      success: true,
      message: "Law created successfully",
      law: newLaw,
    });
  }
);

// Add a New SubClause to Existing Law
export const addSubClause = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    console.log(req.body)
    const { lawId } = req.params;
    const { clauseNumber, lawTextEnglish, lawTextUrdu, explanationEnglish, explanationUrdu } = req.body;

    // ✅ Validate required fields
    if (!lawTextEnglish || !lawTextUrdu) {
      return next(new CustomError("Law text (English & Urdu) are required", 400));
    }

    // ✅ Find existing law
    const existingLaw = await Law.findById(lawId);
    if (!existingLaw) {
      return next(new CustomError("Law not found", 404));
    }
    // console.log(existingLaw)

    // ✅ Create a new subClause object
    const newSubClause = {
      clauseNumber,
      lawTextEnglish,
      lawTextUrdu,
      explanationEnglish,
      explanationUrdu,
    };

    // ✅ Push into array
    existingLaw.subClauses = existingLaw.subClauses || [];
    existingLaw.subClauses.push(newSubClause);

    // ✅ Save updated law
    await existingLaw.save();

    res.status(200).json({
      success: true,
      message: "Sub-clause added successfully",
      law: existingLaw,
    });
  }
);

//update a subClause

export const updateSubClause = asyncErrorHandler(async(req:Request, res:Response, next:NextFunction)=>{
  const { lawId } = req.params;
  const { subClauseId, ...updatedFields } = req.body;
  console.log(updatedFields)

  // ✅ Validate required fields
  if (!subClauseId) {
    return next(new CustomError("Sub-Clause number is required", 400));
  }

   // ✅ Find existing law
  const law = await Law.findById(lawId);
  if (!law) {
    return next(new CustomError("Law not found", 404));
  }

  const subClause = law.subClauses?.find(sc => sc._id?.toString() === subClauseId);
  if (!subClause) return next(new CustomError("Sub-Clause-Id not found", 404));

  Object.assign(subClause, updatedFields); // update only provided fields
  await law.save();

  console.log(law)

  res.status(200).json({ success: true, message: "sub-clause updated successfully", law });

})
 //delete SubClause
export const deleteSubClause = asyncErrorHandler(async(req:Request, res:Response, next:NextFunction)=>{
  const { lawId } = req.params;
  const { subClauseId } = req.body;
  console.log(lawId, subClauseId)

  // ✅ Validate required fields
  if (!subClauseId) {
    return next(new CustomError("Sub-Clause-Id is required", 400));
  }

   // ✅ Find existing law
  const law = await Law.findById(lawId);
  if (!law) {
    return next(new CustomError("Law not found", 404));
  }

  //check if sub-clause exists
  const subClauseExists= law.subClauses?.some((subClause)=> subClause._id?.toString() == subClauseId)
  if (!subClauseExists) return next(new CustomError("Sub-Clause", 404));

  //filter
  law.subClauses= law.subClauses?.filter((subClause)=> subClause._id?.toString() != subClauseId)
  await law.save();

  console.log(law)

  res.status(200).json({ success: true, message: "sub-clause deleted successfully", law});

})


// Get All Laws
export const getAllLaws = asyncErrorHandler(
  async (_req: Request, res: Response) => {
    const laws = await Law.find().populate("subCategory", "name description");

    res.status(200).json({
      success: true,
      total: laws.length,
      laws,
    });
  }
);

// Get Laws by SubCategory ID
export const getLawsBySubCategory = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { subCategoryId } = req.params;

    // Check if subcategory exists
    const subCategory = await SubCategory.findById(subCategoryId);
    if (!subCategory) {
      return next(new CustomError("Subcategory not found", 404));
    }

    // Fetch all laws of that subcategory (subClauses are already embedded)
    const laws = await Law.find({ subCategory: subCategoryId });

    res.status(200).json({
      success: true,
      count: laws.length,
      subCategory,
      laws,
    });
  }
);

// Update Law
export const updateLaw = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { lawId } = req.params;
    const { actName, clauseNumber, title} = req.body;


    const updatedLaw = await Law.findByIdAndUpdate(
      lawId,
      { actName, clauseNumber, title },
      { new: true, runValidators: true }
    );
    if (!updatedLaw) {
      return next(new CustomError("Law not found", 404));
    }
    console.log(updatedLaw)
    res.status(200).json({
      success: true,
      law: updatedLaw,
    });
  });

// Delete Law
export const deleteLaw = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {  
    const { lawId } = req.params;
    const deletedLaw = await Law.findByIdAndDelete(lawId);
    if (!deletedLaw) {
      return next(new CustomError("Law not found", 404));
    }
    res.status(204).json({
      success: true,
      message: "Law deleted successfully",
    });
  }
);

//Needs to be tested
// Get Law by ID
export const getLawById = asyncErrorHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const { lawId } = req.params; 
    const law = await Law.findById(lawId).populate("subCategory", "name description");

    if (!law) {
      return next(new CustomError("Law not found", 404));
    }

    res.status(200).json({
      success: true,
      law,
    });
  }
);