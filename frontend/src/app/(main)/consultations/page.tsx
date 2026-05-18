"use client";

import { useState, useEffect } from "react";
import { useAppSelector, useAppDispatch } from "@/lib/redux/hooks";
import { getMyConsultations } from "@/lib/redux/slices/consultationSlice";
import { Consultation } from "@/types/consultation";
import { getImageUrl } from "@/utils/imageUtils";
import Link from "next/link";

type Status = "pending" | "active" | "rejected" | "completed";



const statusColor: Record<Status, string> = {
  pending: "text-yellow-500 border-yellow-600/30 bg-yellow-600/10",
  active: "text-green-500 border-green-600/30 bg-green-600/10",
  rejected: "text-red-500 border-red-600/30 bg-red-600/10",
  completed: "text-gray-400 border-gray-600/30 bg-gray-600/10",
};

export default function ClientConsultationsPage() {
  const [filter, setFilter] = useState<"all" | Status>("all");
  const { consultations, loading, error } = useAppSelector((state) => state.consultations);
  const dispatch = useAppDispatch();

  console.log(consultations);

  useEffect(() => {
    dispatch(getMyConsultations());
  }, [dispatch]);

  const filtered =
    filter === "all"
      ? consultations
      : consultations.filter((c) => c.status === filter);

  return (
    <div className="min-h-screen mt-16 w-full bg-[#0a0a08] text-[#e8d5b0] p-8">
      <h1 className="text-2xl font-semibold mb-6">My Consultations</h1>

      {/* Filter pills */}
      <div className="flex gap-2 mb-6">
        {["all", "pending", "active", "rejected", "completed"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f as any)}
            className={`px-3 py-1 rounded-full text-sm border ${
              filter === f
                ? "bg-[#C2902D]/20 border-[#C2902D] text-[#C2902D]"
                : "border-white/10 text-gray-400"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Consultation list */}
     <div className="space-y-4 max-w-xxl">
      {filtered?.map((c: Consultation) => (
        <div
          key={c._id}
          className="bg-white/5 border border-[#C2902D]/20 rounded-xl p-4 hover:bg-[#C2902D]/5 transition"
        >
          <div className="flex justify-between items-center mb-1">
            <Link href={`/profile/${
    typeof c.lawyerId === "string" ? c.lawyerId : c.lawyerId._id
  }`}>
            <div className="flex items-center gap-3">
              {/* Profile Picture */}
              <img
                src={
                  c?.lawyerProfile?.profilePic
                    ? getImageUrl(c.lawyerProfile.profilePic)
                    : "/profileImg/no_profile_photo.jpg"
                }
                className="w-10 h-10 rounded-full object-cover"
              />

              {/* Lawyer Name */}
              {typeof c.lawyerId !== "string" && <p className="font-semibold">
                {c.lawyerId?.firstName} {c.lawyerId?.lastName}
              </p>}
            </div>
            </Link>

            <span
              className={`text-xs px-3 py-1 rounded-full border ${statusColor[c.status]}`}
            >
              {c.status}
            </span>
          </div>

          <p className="text-[#C2902D] text-sm">{c.subject}</p>

          <p className="text-xs text-gray-400 mt-1">
            {new Date(c.createdAt).toDateString()}
          </p>
        </div>
      ))}
    </div>
    </div>
  );
}

