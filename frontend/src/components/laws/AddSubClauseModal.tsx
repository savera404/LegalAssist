"use client";

import { useRef } from "react";
import { useAppDispatch } from "@/lib/redux/hooks";
import {
  addSubClauseToLaw,
  updateSubClause,
} from "@/lib/redux/slices/lawSlice";
import { ISubClause } from "@/types/law";

interface AddSubClauseModalProps {
  lawId: string;
  onClose: () => void;
  existingSubClause?: ISubClause; // 👈 optional (edit mode)
}

export default function AddSubClauseModal({
  lawId,
  onClose,
  existingSubClause,
}: AddSubClauseModalProps) {
  const dispatch = useAppDispatch();
  // console.log("lawId",lawId)
  // console.log(existingSubClause)

  // 🔹 Refs for inputs
  // const subClauseNumberRef = useRef<HTMLInputElement>(null);
  const lawTextEnglishRef = useRef<HTMLTextAreaElement>(null);
  const lawTextUrduRef = useRef<HTMLTextAreaElement>(null);
  const explanationEnglishRef = useRef<HTMLTextAreaElement>(null);
  const explanationUrduRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = async () => {
    const subClauseData = {
      // subClauseNumber: subClauseNumberRef.current?.value || "",
      lawTextEnglish: lawTextEnglishRef.current?.value || "",
      lawTextUrdu: lawTextUrduRef.current?.value || "",
      explanationEnglish: explanationEnglishRef.current?.value || "",
      explanationUrdu: explanationUrduRef.current?.value || "",
    };

    // console.log(subClauseData, lawId)

    if (existingSubClause) {
      //  UPDATE MODE
      await dispatch(
        updateSubClause({
          lawId,
          subClauseId: existingSubClause?._id,
          // subClauseNumber: existingSubClause?.subClauseNumber,
          updatedFields: subClauseData,
        }),
      );
    } else {
      // ➕ ADD MODE
      await dispatch(
        addSubClauseToLaw({
          lawId,
          subClauseData,
        }),
      );
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex justify-center items-center z-50">
      <div className="bg-bgBlack w-full max-w-2xl p-6 rounded-2xl overflow-y-auto max-h-[80vh]">
        <h2 className="text-2xl font-bold mb-4 text-white">
          {existingSubClause ? "Update Sub-Clause" : "Add Sub-Clause"}
        </h2>

        {/* <input
          ref={subClauseNumberRef}
          placeholder="Sub Clause Number"
          defaultValue={existingSubClause?.subClauseNumber}
          className="w-full mb-2 p-2 rounded bg-bgGray text-white"
        /> */}

        <textarea
          ref={lawTextEnglishRef}
          placeholder="Law Text (English)"
          defaultValue={existingSubClause?.lawTextEnglish}
          className="w-full mb-2 p-2 rounded bg-bgGray text-white"
        />

        <textarea
          ref={lawTextUrduRef}
          placeholder="Law Text (Urdu)"
          defaultValue={existingSubClause?.lawTextUrdu}
          className="w-full mb-2 p-2 rounded bg-bgGray text-white"
        />

        <textarea
          ref={explanationEnglishRef}
          placeholder="Explanation (English)"
          defaultValue={existingSubClause?.explanationEnglish}
          className="w-full mb-2 p-2 rounded bg-bgGray text-white"
        />

        <textarea
          ref={explanationUrduRef}
          placeholder="Explanation (Urdu)"
          defaultValue={existingSubClause?.explanationUrdu}
          className="w-full mb-2 p-2 rounded bg-bgGray text-white"
        />

        <div className="flex justify-end gap-3 mt-4">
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
            {existingSubClause ? "Update Sub-Clause" : "Add Sub-Clause"}
          </button>
        </div>
      </div>
    </div>
  );
}
