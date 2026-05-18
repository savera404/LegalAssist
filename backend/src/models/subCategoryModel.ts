import { Schema, model, Document, Types } from "mongoose";
import { ICategory } from "./categoryModel";

export interface ISubCategory extends Document {
  name: string;
  description?: string;
  category: Types.ObjectId | ICategory;
}

const subCategorySchema = new Schema<ISubCategory>(
  {
    name: { type: String, required: true },
    description: String,
    category: { type: Schema.Types.ObjectId, ref: "Category", required: true },
  },
  { timestamps: true }
);

export const SubCategory = model<ISubCategory>("SubCategory", subCategorySchema);
