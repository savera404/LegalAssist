import { Schema, model, Document, Types } from "mongoose";
import { ISubCategory } from "./subCategoryModel";


export interface ICaseSchema extends Document {
  title: string;
  lawsCited: string[];          // e.g. ["Family Courts Act 1964", "Nikahnama Ordinance"]
  description: string;          // description
  englishSummary: string;       // Short summary in English
  englishResult: string;   
  urduSummary?: string;         // Optional Urdu translation
  urduResult?: string;    
  pdfUrl?: string;              // Link to download PDF
  subCategory: Types.ObjectId | ISubCategory;  // Reference to SubCategory
}

const caseSchema = new Schema<ICaseSchema>(
  {
    title: { type: String, required: true },
    lawsCited: [{ type: String, required: true }],
    description: { type: String, required: true },
    englishSummary: { type: String, required: true },
    englishResult: { type: String, required: true },
    urduSummary: { type: String },
    urduResult: { type: String },
    pdfUrl: { type: String }, // Can be a link or local file path
    subCategory: {
      type: Schema.Types.ObjectId,
      ref: "SubCategory",
      required: true,
    },
  },
  { timestamps: true }
);

export const CaseSchema = model<ICaseSchema>("CaseSchema", caseSchema);

