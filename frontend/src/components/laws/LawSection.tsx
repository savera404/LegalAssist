"use client";
import { useState } from "react";
import AdminOnly from "../auth/AdminOnly";
import AddLawModal from "./AddLawModal";
import { useAppSelector } from "@/lib/redux/hooks";
import LawCard from "./LawCard";
import { EmptyState } from "../common/EmptyState";


interface LawsByCategoryProps {
  selectedSubCategoryName?: string;
}

export default function LawsSection({ selectedSubCategoryName }: LawsByCategoryProps) {
  const [showAddModal, setShowAddModal] = useState(false);

  const lawsBySubCategory = useAppSelector(
    (state) => state.laws.lawsBySubCategory
  );

  const selectedSubCategoryId = useAppSelector(
    (state) => state.laws.selectedSubCategoryId
  );

  const selectedLaws =
    selectedSubCategoryId && lawsBySubCategory[selectedSubCategoryId]
      ? lawsBySubCategory[selectedSubCategoryId]
      : [];

  return (
    <section className="flex-1 px-4 pt-4">
      {selectedSubCategoryName && (
        <div className="mb-8 flex justify-between items-center">
          <h1 className="font-imbue text-3xl sm:text-4xl text-white">
            Laws: {selectedSubCategoryName}
          </h1>

          <AdminOnly>
            <button
              onClick={() => setShowAddModal(true)}
              className="cursor-pointer bg-primary px-4 py-2 rounded-lg text-white hover:opacity-90 transition"
            >
              + Add Clause
            </button>
          </AdminOnly>
        </div>
      )}

      {showAddModal && selectedSubCategoryId && (
        <AddLawModal
          subCategoryId={selectedSubCategoryId}
          onClose={() => setShowAddModal(false)}
        />
      )}

      {/* {selectedLaws.length === 0 && (
        <EmptyState message="No laws available for this subcategory" />
      )} */}

      {selectedLaws.map((law) => (
        <LawCard key={law._id} law={law} />
      ))}
    </section>
  );
}