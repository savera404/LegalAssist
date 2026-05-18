"use client";

import { useRef, useEffect } from "react";
import { useAppDispatch } from "@/lib/redux/hooks";
import {
  addCaseToSubCategory,
  updateCase,
} from "@/lib/redux/slices/caseSlice";

interface CaseFormData {
  _id?: string;
  title: string;
  lawsCited: string[];
  description: string;
  englishSummary: string;
  englishResult: string;
  urduSummary?: string;
  urduResult?: string;
  pdfUrl?: string;
}

interface CaseModalProps {
  subCategoryId: string;
  onClose: () => void;
  initialData?: CaseFormData; // 🔥 if exists → update mode
}

export default function CaseModal({
  subCategoryId,
  onClose,
  initialData,
}: CaseModalProps) {
  const dispatch = useAppDispatch();
  const isEditMode = !!initialData;

  // 🔹 Refs
  const titleRef = useRef<HTMLInputElement>(null);
  const lawsCitedRef = useRef<HTMLInputElement>(null);
  const descriptionRef = useRef<HTMLTextAreaElement>(null);
  const englishSummaryRef = useRef<HTMLInputElement>(null);
  const englishResultRef = useRef<HTMLInputElement>(null);
  const urduSummaryRef = useRef<HTMLInputElement>(null);
  const urduResultRef = useRef<HTMLInputElement>(null);
  const pdfUrlRef = useRef<HTMLInputElement>(null);

  //  Prefill if update
  useEffect(() => {
    if (!initialData) return;

    if (titleRef.current) titleRef.current.value = initialData.title;
    if (lawsCitedRef.current)
      lawsCitedRef.current.value = initialData.lawsCited.join(", ");
    if (descriptionRef.current)
      descriptionRef.current.value = initialData.description;
    if (englishSummaryRef.current)
      englishSummaryRef.current.value = initialData.englishSummary;
    if (englishResultRef.current)
      englishResultRef.current.value = initialData.englishResult;
    if (urduSummaryRef.current)
      urduSummaryRef.current.value = initialData.urduSummary || "";
    if (urduResultRef.current)
      urduResultRef.current.value = initialData.urduResult || "";
    if (pdfUrlRef.current)
      pdfUrlRef.current.value = initialData.pdfUrl || "";
  }, [initialData]);

  const handleSubmit = async () => {
    if (!subCategoryId) return;

    const caseData = {
      title: titleRef.current?.value.trim() || "",
      lawsCited:
        lawsCitedRef.current?.value
          .split(",")
          .map((law) => law.trim())
          .filter(Boolean) || [],
      description: descriptionRef.current?.value.trim() || "",
      englishSummary: englishSummaryRef.current?.value.trim() || "",
      englishResult: englishResultRef.current?.value.trim() || "",
      urduSummary: urduSummaryRef.current?.value.trim(),
      urduResult: urduResultRef.current?.value.trim(),
      pdfUrl: pdfUrlRef.current?.value.trim(),
      subCategory: subCategoryId,
    };

    let resultAction;

    if (isEditMode && initialData?._id) {
      resultAction = await dispatch(
        updateCase({
          caseId: initialData._id,
          updatedFields: caseData,
        })
      );
    } else {
      resultAction = await dispatch(
        addCaseToSubCategory({
          subCategoryId,
          caseData,
        })
      );
    }

    if (
      addCaseToSubCategory.fulfilled.match(resultAction) ||
      updateCase.fulfilled.match(resultAction)
    ) {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex justify-center items-center z-50">
      <div className="bg-bgBlack w-full max-w-3xl p-6 rounded-2xl overflow-y-auto max-h-[90vh]">
        <h2 className="text-2xl font-bold mb-6 text-white">
          {isEditMode ? "Update Case" : "Add New Case"}
        </h2>

        <input
          ref={titleRef}
          placeholder="Case Title"
          className="w-full mb-3 p-3 rounded bg-bgGray text-white"
        />

        <input
          ref={lawsCitedRef}
          placeholder="Laws Cited (comma separated)"
          className="w-full mb-3 p-3 rounded bg-bgGray text-white"
        />

        <textarea
          ref={descriptionRef}
          placeholder="Description"
          className="w-full mb-3 p-3 rounded bg-bgGray text-white"
        />

        <input
          ref={englishSummaryRef}
          placeholder="English Summary"
          className="w-full mb-3 p-3 rounded bg-bgGray text-white"
        />

        <input
          ref={englishResultRef}
          placeholder="English Result"
          className="w-full mb-3 p-3 rounded bg-bgGray text-white"
        />

        <input
          ref={urduSummaryRef}
          placeholder="Urdu Summary"
          className="w-full mb-3 p-3 rounded bg-bgGray text-white"
        />

        <input
          ref={urduResultRef}
          placeholder="Urdu Result"
          className="w-full mb-3 p-3 rounded bg-bgGray text-white"
        />

        <input
          ref={pdfUrlRef}
          placeholder="PDF URL"
          className="w-full mb-4 p-3 rounded bg-bgGray text-white"
        />

        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={onClose}
            className="cursor-pointer px-4 py-2 bg-gray-600 rounded"
          >
            Cancel
          </button>

          <button
            onClick={handleSubmit}
            className="cursor-pointer px-4 py-2 bg-primary text-white rounded"
          >
            {isEditMode ? "Update" : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}