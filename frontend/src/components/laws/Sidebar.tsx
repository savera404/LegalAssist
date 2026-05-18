import React from "react";
import { Heart } from "lucide-react";
import { SubCategory } from "@/types/subCategory";

export default function Sidebar({
  categoryName,
  subCategories,
  onSubCategoryClick,
  loading,
  selectedSubCategoryId,
}: {
  categoryName?: string;
  subCategories: SubCategory[];
  onSubCategoryClick?: (subCategoryId: string) => void;
  loading?: boolean;
  selectedSubCategoryId?: string | null;
}) {
  return (
    <aside className="fixed top-0 left-0 mt-16 w-64 border-r border-primary min-h-screen p-4 hidden lg:block bg-black">
      {categoryName && (
        <div className="mb-6">
          <button className="w-full flex items-center space-x-2 px-4 py-2 rounded border border-primary text-primary">
            <span>{categoryName}</span>
          </button>
        </div>
      )}
      <nav className="mt-6 space-y-2">
        {subCategories.map((subCategory, index) => {
          const isSelected = selectedSubCategoryId === subCategory._id;
          return (
            <button
              key={subCategory._id}
              onClick={() => {
                // console.log("Sidebar button clicked for:", subCategory._id);
                onSubCategoryClick?.(subCategory._id);
              }}
              className={`cursor-pointer font-hedvig w-full text-left block px-4 py-2 rounded transition-colors 
                   ${isSelected ? "bg-primary text-white font-medium" : "text-primary hover:bg-blackSecondary"} ${
                     loading ? "opacity-50 cursor-wait" : ""
                   }
              `}
              disabled={loading}
            >
              {subCategory.name}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
