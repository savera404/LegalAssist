import { SubCategory } from "./subCategory";

export interface Case {
  _id: string;
  title: string;
  lawsCited: string[];
  description: string;
  englishSummary: string;
  englishResult: string;
  urduSummary?: string;
  urduResult?: string;
  pdfUrl?: string;
  subCategory: string; // SubCategory ID
  createdAt?: string;
  updatedAt?: string;
}