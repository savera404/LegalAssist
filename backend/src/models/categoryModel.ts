import { Schema, model, Document } from "mongoose";
import slugify from "slugify"; 

export interface ICategory extends Document {
  name: string;
  description?: string;
  slug: string;
}

const categorySchema = new Schema<ICategory>(
  {
    name: { type: String, required: true, unique: true },
    description: String,
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },
  },
  { timestamps: true }
);

// ✅ Automatically create slug from name before saving
categorySchema.pre("save", function (next) {
  if (this.isModified("name") || !this.slug) {
    this.slug = slugify(this.name, { lower: true, strict: true });
  }
  next();
});

// ✅ Automatically update slug when name is updated via findByIdAndUpdate
categorySchema.pre("findOneAndUpdate", function (next) {
  const update = this.getUpdate() as any;
  if (update.name) {
    update.slug = slugify(update.name, { lower: true, strict: true });
  }
  next();
});

export const Category = model<ICategory>("Category", categorySchema);
