"use client";

import { useState } from "react";
import { useAppDispatch } from "@/lib/redux/hooks";
import { requestConsultation } from "@/lib/redux/slices/consultationSlice";

interface Props {
  lawyerId: string;
  onClose: () => void;
}
export default function ConsultationModal({ lawyerId, onClose }: Props) {
  const dispatch = useAppDispatch();

  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [requestSent, setRequestSent] = useState(false);

  const handleSubmit = async () => {
    await dispatch(
      requestConsultation({
        lawyerId,
        subject,
        description,
      }),
    );
    setRequestSent(true);
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40">
      <div className="bg-white p-6 rounded-lg w-[400px]">
        {requestSent ? (
          <div className="text-center">
            <h2 className="text-lg font-bold mb-4 text-primary">
              Request Sent Successfully
            </h2>
            <p className="text-green-600 mb-4">Status: Pending</p>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-[#C2902D] text-white cursor-pointer"
            >
              Close
            </button>
          </div>
        ) : (
          <>
            <h2 className="text-lg font-bold mb-4 text-primary">
              Request Consultation
            </h2>

            <input
              type="text"
              placeholder="Subject"
              className="w-full border p-2 mb-3 text-black font-bold"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />

            <textarea
              placeholder="Short description of your issue"
              className="w-full border p-2 mb-3 text-black font-bold"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            <div className="flex justify-end gap-2">
              <button
                onClick={onClose}
                className="px-4 py-2 border text-black cursor-pointer"
              >
                Cancel
              </button>

              <button
                onClick={handleSubmit}
                className="px-4 py-2 bg-[#C2902D] text-white cursor-pointer "
              >
                Send Request
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
