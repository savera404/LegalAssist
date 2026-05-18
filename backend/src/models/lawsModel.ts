import { Schema, model, Document, Types } from "mongoose";
import { ISubCategory } from "./subCategoryModel";

// SubClause Interface

interface ISubClause {
  _id? : Types.ObjectId;
  subClauseNumber?: string;
  lawTextEnglish: string;
  lawTextUrdu: string;
  explanationEnglish?: string;
  explanationUrdu?: string;
}


// Law Interface
export interface ILaw extends Document {
  actName: string;
  clauseNumber?: string;
  title: string;
  subCategory: Types.ObjectId | ISubCategory;
  subClauses?: ISubClause[];
}

// Schema Definition

const subClauseSchema = new Schema<ISubClause>(
  {
    subClauseNumber: { type: String },
    lawTextEnglish: { type: String, required: true },
    lawTextUrdu: { type: String, required: true },
    explanationEnglish: { type: String },
    explanationUrdu: { type: String },
  },
);

const lawSchema = new Schema<ILaw>(
  {
    actName: { type: String, required: true },
    clauseNumber: { type: String },
    title: { type: String, required: true },
    subCategory: {
      type: Schema.Types.ObjectId,
      ref: "SubCategory",
      required: true,
    },
    subClauses: [subClauseSchema],
  },
  { timestamps: true }
);

export const Law = model<ILaw>("Law", lawSchema);
