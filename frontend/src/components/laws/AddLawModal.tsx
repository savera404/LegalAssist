"use client";

import { useRef, useState } from "react";
import { useAppDispatch } from "@/lib/redux/hooks";
import { addLawToSubCategory } from "@/lib/redux/slices/lawSlice";

interface AddLawModalProps {
  // modal should only be opened when we have a valid subcategory id
  subCategoryId: string;
  onClose: () => void;
}

export default function AddLawModal({
  subCategoryId,
  onClose,
}: AddLawModalProps) {
  const dispatch = useAppDispatch();

  // 🔹 Main fields refs
  const actNameRef = useRef<HTMLInputElement>(null);
  const clauseNumberRef = useRef<HTMLInputElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  // const descriptionRef = useRef<HTMLTextAreaElement>(null);

  // 🔹 SubClauses stored in state only for rendering
  const [subClausesCount, setSubClausesCount] = useState([0]);

  // 🔹 Dynamic refs array
  const subClauseRefs = useRef<any[]>([]);

  const addSubClause = () => {
    setSubClausesCount([...subClausesCount, subClausesCount.length]);
  };

  const handleSubmit = async () => {
    // ensure we have a valid id before dispatching
    if (!subCategoryId) {
      console.error("Cannot submit law without a subCategoryId");
      return;
    }

    const subClauses = subClauseRefs.current.map((clause) => ({
      subClauseNumber: clause.subClauseNumber?.value || "",
      lawTextEnglish: clause.lawTextEnglish?.value || "",
      lawTextUrdu: clause.lawTextUrdu?.value || "",
      explanationEnglish: clause.explanationEnglish?.value || "",
      explanationUrdu: clause.explanationUrdu?.value || "",
    }));

    const lawData = {
      actName: actNameRef.current?.value.trim(),
      clauseNumber: clauseNumberRef.current?.value,
      title: titleRef.current?.value.trim(),
      subCategory: subCategoryId,
      subClauses,
    };
    console.log("Submitting payload:", lawData);

    const resultAction = await dispatch(
      addLawToSubCategory({
        subCategoryId,
        lawData,
      }),
    );

    if (addLawToSubCategory.fulfilled.match(resultAction)) {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex justify-center items-center z-50">
      <div className="bg-bgBlack w-full max-w-3xl p-6 rounded-2xl overflow-y-auto max-h-[90vh]">
        <h2 className="text-2xl font-bold mb-4 text-white">Add New Clause</h2>

        {/* 🔹 Main Inputs */}
        <input
          ref={actNameRef}
          placeholder="Act Name"
          className="w-full mb-3 p-3 rounded bg-bgGray text-white"
        />

        <input
          ref={clauseNumberRef}
          placeholder="Clause Number"
          className="w-full mb-3 p-3 rounded bg-bgGray text-white"
        />

        <input
          ref={titleRef}
          placeholder="Title"
          className="w-full mb-3 p-3 rounded bg-bgGray text-white"
        />

        {/* <textarea
          ref={descriptionRef}
          placeholder="Description"
          className="w-full mb-4 p-3 rounded bg-bgGray text-white"
        /> */}

        <h3 className="text-xl font-semibold text-white mt-4">Sub Clauses</h3>

        {subClausesCount.map((_, index) => {
          if (!subClauseRefs.current[index]) {
            subClauseRefs.current[index] = {};
          }

          return (
            <div key={index} className="bg-bgGray p-4 rounded-lg mt-3">
              <input
                placeholder="Sub Clause Number"
                className="w-full mb-2 p-2 rounded bg-black text-white"
                ref={(el) => {
                  subClauseRefs.current[index].subClauseNumber = el;
                }}
              />

              <textarea
                placeholder="Law Text (English)"
                className="w-full mb-2 p-2 rounded bg-black text-white"
                ref={(el) => {
                  subClauseRefs.current[index].lawTextEnglish = el;
                }}
              />

              <textarea
                placeholder="Law Text (Urdu)"
                className="w-full mb-2 p-2 rounded bg-black text-white"
                ref={(el) => {
                  subClauseRefs.current[index].lawTextUrdu = el;
                }}
              />

              <textarea
                placeholder="Explanation (English)"
                className="w-full mb-2 p-2 rounded bg-black text-white"
                ref={(el) => {
                  subClauseRefs.current[index].explanationEnglish = el;
                }}
              />

              <textarea
                placeholder="Explanation (Urdu)"
                className="w-full p-2 rounded bg-black text-white"
                ref={(el) => {
                  subClauseRefs.current[index].explanationUrdu = el;
                }}
              />
            </div>
          );
        })}

        <button
          onClick={addSubClause}
          className="mt-4 bg-primary px-4 py-2 rounded text-white"
        >
          + Add Another Sub Clause
        </button>

        <div className="flex justify-end gap-3 mt-6">
          <button onClick={onClose} className="px-4 py-2 bg-gray-600 rounded">
            Cancel
          </button>

          <button
            onClick={handleSubmit}
            className="cursor-pointer px-4 py-2 bg-primary text-white rounded"
          >
            Create Law
          </button>
        </div>
      </div>
    </div>
  );
}
