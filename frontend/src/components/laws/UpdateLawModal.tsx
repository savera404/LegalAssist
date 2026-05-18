"use client";

import { useRef, useState } from "react";
import { useAppDispatch } from "@/lib/redux/hooks";
import { updateLaw } from "@/lib/redux/slices/lawSlice";
import { Law } from "@/types/law";

interface UpdateModalProps {
  // modal should only be opened when we have a valid subcategory id
  existingLaw : Partial<Law>
  onClose: () => void;
}

export default function UpdateLawModal({
  existingLaw,
  onClose,
}: UpdateModalProps) {
  const dispatch = useAppDispatch();
  const lawId= existingLaw?._id

  // 🔹 Main fields refs
  const actNameRef = useRef<HTMLInputElement>(null);
  const clauseNumberRef = useRef<HTMLInputElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);


  const handleSubmit = async () => {
      // ensure we have a valid id before dispatching
      if (!lawId) {
        console.error("Cannot submit law without a lawId");
        return;
      }

      const updatedFields = {
        actName: actNameRef.current?.value.trim(),
        clauseNumber: clauseNumberRef.current?.value,
        title: titleRef.current?.value.trim(),
      };
      console.log("Submitting payload:", updatedFields);

      const resultAction = await dispatch(
        updateLaw({
            lawId,
            updatedFields,
        })
      );

      if (updateLaw.fulfilled.match(resultAction)) {
        onClose();
      }
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex justify-center items-center z-50">
      <div className="bg-bgBlack w-full max-w-3xl p-6 rounded-2xl overflow-y-auto max-h-[90vh]">
        <h2 className="text-2xl font-bold mb-4 text-white">
          update Law
        </h2>

        {/* 🔹 Main Inputs */}
        <input
          ref={actNameRef}
          placeholder="Act Name"
          defaultValue={existingLaw?.actName}
          className="w-full mb-3 p-3 rounded bg-bgGray text-white"
        />

        <input
          ref={clauseNumberRef}
          placeholder="Clause Number"
          defaultValue={existingLaw?.clauseNumber}
          className="w-full mb-3 p-3 rounded bg-bgGray text-white"
        />

        <input
          ref={titleRef}
          placeholder="Title"
          defaultValue={existingLaw?.title}
          className="w-full mb-3 p-3 rounded bg-bgGray text-white"
        />

        {/* <textarea
          ref={descriptionRef}
          placeholder="Description"
          className="w-full mb-4 p-3 rounded bg-bgGray text-white"
        /> */}


        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-600 rounded"
          >
            Cancel
          </button>

          <button
            onClick={handleSubmit}
            className="cursor-pointer px-4 py-2 bg-primary text-white rounded"
          >
            update Law
          </button>
        </div>
      </div>
    </div>
  );
}