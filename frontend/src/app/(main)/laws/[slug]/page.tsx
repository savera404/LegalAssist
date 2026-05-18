"use client";
import Sidebar from "@/components/laws/Sidebar";
import LawsSection from "@/components/laws/LawSection";
import { useEffect } from "react";
import { useParams } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/lib/redux/hooks";
import { fetchCategories } from "@/lib/redux/slices/categorySlice";
import { fetchSubCategories } from "@/lib/redux/slices/subCategorySlice";
import {
  fetchLawsBySubCategory,
  resetSelectedSubCategoryId,
} from "@/lib/redux/slices/lawSlice";

export default function LawsPage() {
  const { slug } = useParams<{ slug: string }>();
  const dispatch = useAppDispatch();

  const categoriesLoading = useAppSelector((state) => state.categories.loading);
  const categories = useAppSelector((state) => state.categories.categories);

  const category = categories?.find((c) => c.slug === slug);

  const subCategories = useAppSelector(
    (state) =>
      category && state.subCategories.subCategoriesByCategory[category._id],
  );

  const selectedSubCategoryId = useAppSelector(
    (state) => state.laws.selectedSubCategoryId,
  );

  const lawsLoading = useAppSelector((state) => state.laws.loading);

  const handleFetchLaws = (subCategoryId: string) => {
    dispatch(fetchLawsBySubCategory(subCategoryId));
  };

  useEffect(() => {
    if (!categories && !categoriesLoading) {
      dispatch(fetchCategories());
    }
  }, [categories, categoriesLoading, dispatch]);

  useEffect(() => {
    if (category?._id) {
      // Reset selected subcategory when category changes
      dispatch(resetSelectedSubCategoryId());
      dispatch(fetchSubCategories(category._id));
    }
  }, [category?._id, dispatch]);

  // Auto-select first subcategory when subcategories are loaded
  useEffect(() => {
    if (subCategories && subCategories.length > 0 && !selectedSubCategoryId) {
      const firstSubCategoryId = subCategories[0]._id;
      dispatch(fetchLawsBySubCategory(firstSubCategoryId));
    }
  }, [subCategories, selectedSubCategoryId, dispatch]);

  // Find the selected subcategory object
  const selectedSubCategory = subCategories?.find(
    (sub) => sub._id === selectedSubCategoryId,
  );

  if (categoriesLoading) return <p>Loading categories...</p>;
  if (!category) return <p>Category not found</p>;
  return (
    <div className="relative flex h-screen ">
      {/* Sidebar */}
      <Sidebar
        categoryName={category?.name}
        subCategories={subCategories || []}
        onSubCategoryClick={handleFetchLaws}
        loading={lawsLoading}
        selectedSubCategoryId={selectedSubCategoryId}
      />
      {/* Main Content Area */}
      <main className="flex-1 overflow-auto lg:ml-64 lg:mt-16">
        <LawsSection selectedSubCategoryName={selectedSubCategory?.name} />
      </main>
    </div>
  );
}
