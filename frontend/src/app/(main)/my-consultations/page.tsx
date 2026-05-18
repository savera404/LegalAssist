"use client";
import { useEffect, useState } from "react";
import { useAppSelector, useAppDispatch } from "@/lib/redux/hooks";
import { useRouter } from "next/navigation";
import { acceptConsultation, getLawyerConsultations, rejectConsultation } from "@/lib/redux/slices/consultationSlice";
import { Consultation } from "@/types/consultation";


type Status = "pending" | "active" | "rejected" |"completed";

const statusColor: Record<Status, string> = {
  pending: "text-yellow-500 border-yellow-600/30 bg-yellow-600/10",
  active: "text-green-500 border-green-600/30 bg-green-600/10",
  rejected: "text-red-500 border-red-600/30 bg-red-600/10",
  completed: "text-gray-400 border-gray-600/30 bg-gray-600/10",
};


export default function LawyerConsultationsPage() {
  const [filter, setFilter] = useState<"all" | Status>("all");
  const router = useRouter();
  const { user } = useAppSelector((state) => state.auth);
  const { consultations, loading, error } = useAppSelector((state) => state.consultations);
    const dispatch = useAppDispatch();
  
    console.log(consultations);
  
    useEffect(() => {
      dispatch(getLawyerConsultations());
    }, [dispatch]);
  // useEffect(() => {
  //   if (!user || user.role !== "lawyer") {
  //     router.replace("/login"); // redirect non-lawyers to login page
  //   }
  // }, [user, router]);

  const filtered =
    filter === "all"
      ? consultations
      : consultations.filter((c) => c.status === filter);

  async function acceptConsultationHandler(consultationId:string){
    await dispatch(
          acceptConsultation(consultationId)
    );
  }
  async function rejectConsultationHandler(consultationId:string){
    await dispatch(
          rejectConsultation(consultationId)
    );
  }
  return (
    <div className="min-h-screen mt-16 bg-[#0a0a08] text-[#e8d5b0] p-8">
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
      

      <div className="space-y-4 max-w-3xl">
        {filtered.map((c: Consultation) => (
          <div
            key={c._id}
            className="bg-white/5 border border-[#C2902D]/20 rounded-xl p-6"
          >
            
            <p className="text-xs text-gray-400 mt-1">
              {new Date(c.createdAt).toDateString()}
            </p>
            <div className="flex justify-between my-2">
              {typeof c.clientId !== "string" &&  <p className="font-semibold">{c.clientId?.firstName} {c.clientId?.lastName}</p>}
            

              <span className={`text-xs px-3 py-1 rounded-full border ${statusColor[c.status]}`}>
                {c.status}
              </span>
            </div>

            <p className="text-[#C2902D] font-medium">{c.subject}</p>

            <p className="text-sm text-gray-400 mt-2">{c.description}</p>


            {c.status === "pending" && (
              <div className="flex gap-3 mt-4">
                <button className="px-4 py-2 rounded bg-green-600 text-white text-sm" onClick={() => acceptConsultationHandler(c._id)}>
                  Accept
                </button>

                <button className="px-4 py-2 rounded bg-red-600 text-white text-sm" onClick={() =>rejectConsultationHandler(c._id)}>
                  Reject
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}